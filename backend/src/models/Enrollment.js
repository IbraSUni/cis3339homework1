const mongoose = require('mongoose');
const jsonOptions = require('./jsonOptions');

const { Schema, model } = mongoose;

/**
 * Schema-level referential integrity: an enrollment can only point at a student
 * and a course that exist. The routes check this first to return friendly 404s;
 * these validators are the safety net for any other code path.
 */
function mustExist(modelName, label) {
  return {
    async validator(id) {
      if (!id) return true; // "required" reports missing values
      return Boolean(await mongoose.model(modelName).exists({ _id: id }));
    },
    message: `${label} does not exist.`,
  };
}

const enrollmentSchema = new Schema(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'A student is required.'],
      validate: mustExist('Student', 'The selected student'),
    },
    course: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'A course is required.'],
      validate: mustExist('Course', 'The selected course'),
    },
  },
  {
    collection: 'enrollments',
    timestamps: { createdAt: 'enrolledAt', updatedAt: false },
    toJSON: jsonOptions({ exposeId: true }),
  },
);

// A student can be enrolled in a given course only once.
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true, name: 'unique_student_course' });
// Fast course rosters and cascade deletes by course.
enrollmentSchema.index({ course: 1 }, { name: 'course_lookup' });

module.exports = model('Enrollment', enrollmentSchema);
