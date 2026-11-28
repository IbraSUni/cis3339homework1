const express = require('express');
const Student = require('../models/Student');
const Enrollment = require('../models/Enrollment');
const { badRequest, notFound, conflict } = require('../utils/httpError');
const { asTrimmedString, escapeRegex, normalizeStudentId } = require('../utils/normalize');

const router = express.Router();

async function findStudentOr404(rawStudentId) {
  const studentId = normalizeStudentId(rawStudentId);
  const student = await Student.findOne({ studentId });
  if (!student) throw notFound(`No student with ID ${studentId} was found.`);
  return student;
}

/**
 * GET /api/students
 * GET /api/students?search=john
 * Lists all students, or searches by name (case-insensitive, partial match) or exact student ID.
 */
router.get('/', async (req, res) => {
  const search = asTrimmedString(req.query.search);
  if (search.length > 100) throw badRequest('Search text must be 100 characters or fewer.');

  const filter = search
    ? { $or: [{ name: { $regex: escapeRegex(search), $options: 'i' } }, { studentId: search }] }
    : {};

  const students = await Student.find(filter)
    .collation({ locale: 'en', strength: 2 })
    .sort({ name: 1, studentId: 1 });

  res.json(students);
});

/**
 * GET /api/students/:studentId
 * One student plus the courses they are enrolled in.
 */
router.get('/:studentId', async (req, res) => {
  const student = await findStudentOr404(req.params.studentId);
  const enrollments = await Enrollment.find({ student: student._id }).populate('course');
  const courses = enrollments
    .filter((enrollment) => enrollment.course)
    .map((enrollment) => enrollment.course.toJSON())
    .sort((a, b) => a.courseId.localeCompare(b.courseId));

  res.json({ ...student.toJSON(), courses });
});

/**
 * POST /api/students  { name, studentId, phone, zip }
 * 201 created | 400 validation | 409 duplicate student ID
 */
router.post('/', async (req, res) => {
  const body = req.body ?? {};
  const student = new Student({
    name: body.name,
    // `id` is accepted for compatibility with the original starter API.
    studentId: body.studentId ?? body.id,
    phone: body.phone,
    zip: body.zip,
  });

  await student.validate();

  if (await Student.exists({ studentId: student.studentId })) {
    throw conflict(`A student with ID ${student.studentId} already exists.`, {
      studentId: 'This student ID is already in use.',
    });
  }

  await student.save();

  res
    .status(201)
    .location(`/api/students/${encodeURIComponent(student.studentId)}`)
    .json({ message: `Student ${student.name} (${student.studentId}) was added.`, student });
});

/**
 * DELETE /api/students/:studentId
 * Deletes the student and every enrollment that references them.
 */
router.delete('/:studentId', async (req, res) => {
  const student = await findStudentOr404(req.params.studentId);

  // Remove enrollments first so a failure can never leave enrollments pointing at
  // a deleted student, then sweep once more in case one was created concurrently.
  const first = await Enrollment.deleteMany({ student: student._id });
  await student.deleteOne();
  const sweep = await Enrollment.deleteMany({ student: student._id });
  const removedEnrollments = first.deletedCount + sweep.deletedCount;

  res.json({
    message: `Student ${student.name} (${student.studentId}) was deleted.`,
    student,
    removedEnrollments,
  });
});

module.exports = router;
