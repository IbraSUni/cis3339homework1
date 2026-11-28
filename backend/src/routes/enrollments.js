const express = require('express');
const mongoose = require('mongoose');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { badRequest, notFound, conflict } = require('../utils/httpError');
const { normalizeCourseId, normalizeStudentId } = require('../utils/normalize');

const router = express.Router();

/**
 * GET /api/enrollments
 * GET /api/enrollments?courseId=CIS%203339
 * GET /api/enrollments?studentId=1001
 */
router.get('/', async (req, res) => {
  const filter = {};

  if (req.query.courseId) {
    const courseId = normalizeCourseId(req.query.courseId);
    const course = await Course.findOne({ courseId });
    if (!course) throw notFound(`No course with ID ${courseId} was found.`);
    filter.course = course._id;
  }

  if (req.query.studentId) {
    const studentId = normalizeStudentId(req.query.studentId);
    const student = await Student.findOne({ studentId });
    if (!student) throw notFound(`No student with ID ${studentId} was found.`);
    filter.student = student._id;
  }

  const enrollments = await Enrollment.find(filter)
    .populate('student')
    .populate('course')
    .sort({ enrolledAt: -1 });

  res.json(enrollments.filter((enrollment) => enrollment.student && enrollment.course));
});

/**
 * POST /api/enrollments  { studentId, courseId }
 * 201 created | 400 missing selection | 404 unknown student/course | 409 already enrolled
 */
router.post('/', async (req, res) => {
  const body = req.body ?? {};
  const studentId = normalizeStudentId(body.studentId);
  const courseId = normalizeCourseId(body.courseId);

  const details = {};
  if (!studentId) details.studentId = 'Select a student.';
  if (!courseId) details.courseId = 'Select a course.';
  if (Object.keys(details).length) {
    throw badRequest(
      Object.keys(details).length === 2 ? 'Select a student and a course.' : Object.values(details)[0],
      details,
    );
  }

  const [student, course] = await Promise.all([
    Student.findOne({ studentId }),
    Course.findOne({ courseId }),
  ]);
  if (!student) throw notFound(`No student with ID ${studentId} was found.`);
  if (!course) throw notFound(`No course with ID ${courseId} was found.`);

  if (await Enrollment.exists({ student: student._id, course: course._id })) {
    throw conflict(`${student.name} (${student.studentId}) is already enrolled in ${course.courseId}.`);
  }

  const enrollment = await Enrollment.create({ student: student._id, course: course._id });
  await enrollment.populate(['student', 'course']);

  res.status(201).json({
    message: `${student.name} (${student.studentId}) was enrolled in ${course.courseId}.`,
    enrollment,
  });
});

/**
 * DELETE /api/enrollments/:id
 * Removes one student from one course.
 */
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) throw badRequest('Invalid enrollment ID.');

  const enrollment = await Enrollment.findById(id).populate('student').populate('course');
  if (!enrollment) throw notFound('That enrollment was not found. It may have already been removed.');

  await enrollment.deleteOne();

  const who = enrollment.student
    ? `${enrollment.student.name} (${enrollment.student.studentId})`
    : 'The student';
  const where = enrollment.course ? enrollment.course.courseId : 'the course';

  res.json({ message: `${who} was removed from ${where}.`, enrollment });
});

module.exports = router;
