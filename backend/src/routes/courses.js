const express = require('express');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { notFound, conflict } = require('../utils/httpError');
const { normalizeCourseId } = require('../utils/normalize');

const router = express.Router();

async function findCourseOr404(rawCourseId) {
  const courseId = normalizeCourseId(rawCourseId);
  const course = await Course.findOne({ courseId });
  if (!course) throw notFound(`No course with ID ${courseId} was found.`);
  return course;
}

/**
 * GET /api/courses
 * All courses (sorted by course ID) with the number of students enrolled in each.
 */
router.get('/', async (req, res) => {
  const [courses, counts] = await Promise.all([
    Course.find().sort({ courseId: 1 }),
    Enrollment.aggregate([{ $group: { _id: '$course', count: { $sum: 1 } } }]),
  ]);

  const countByCourse = new Map(counts.map(({ _id, count }) => [String(_id), count]));
  res.json(
    courses.map((course) => ({
      ...course.toJSON(),
      enrollmentCount: countByCourse.get(String(course._id)) ?? 0,
    })),
  );
});

/** GET /api/courses/:courseId */
router.get('/:courseId', async (req, res) => {
  const course = await findCourseOr404(req.params.courseId);
  const enrollmentCount = await Enrollment.countDocuments({ course: course._id });
  res.json({ ...course.toJSON(), enrollmentCount });
});

/**
 * GET /api/courses/:courseId/students
 * The course roster: every student enrolled in the course, sorted by name.
 */
router.get('/:courseId/students', async (req, res) => {
  const course = await findCourseOr404(req.params.courseId);
  const enrollments = await Enrollment.find({ course: course._id }).populate('student');

  const students = enrollments
    .filter((enrollment) => enrollment.student)
    .map((enrollment) => ({
      ...enrollment.student.toJSON(),
      enrollmentId: enrollment.id,
      enrolledAt: enrollment.enrolledAt,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' })
      || a.studentId.localeCompare(b.studentId));

  res.json({ course, students });
});

/**
 * POST /api/courses  { courseId, courseName }
 * 201 created | 400 validation | 409 duplicate course ID
 */
router.post('/', async (req, res) => {
  const body = req.body ?? {};
  const course = new Course({ courseId: body.courseId, courseName: body.courseName });

  await course.validate();

  if (await Course.exists({ courseId: course.courseId })) {
    throw conflict(`A course with ID ${course.courseId} already exists.`, {
      courseId: 'This course ID is already in use.',
    });
  }

  await course.save();

  res
    .status(201)
    .location(`/api/courses/${encodeURIComponent(course.courseId)}`)
    .json({
      message: `Course ${course.courseId} (${course.courseName}) was added.`,
      course: { ...course.toJSON(), enrollmentCount: 0 },
    });
});

/**
 * DELETE /api/courses/:courseId
 * Deletes the course and every enrollment that references it.
 */
router.delete('/:courseId', async (req, res) => {
  const course = await findCourseOr404(req.params.courseId);

  const first = await Enrollment.deleteMany({ course: course._id });
  await course.deleteOne();
  const sweep = await Enrollment.deleteMany({ course: course._id });
  const removedEnrollments = first.deletedCount + sweep.deletedCount;

  res.json({
    message: `Course ${course.courseId} (${course.courseName}) was deleted.`,
    course,
    removedEnrollments,
  });
});

module.exports = router;
