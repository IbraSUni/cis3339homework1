const { Schema, model } = require('mongoose');
const jsonOptions = require('./jsonOptions');
const { collapseSpaces, normalizeCourseId } = require('../utils/normalize');

// Letters, numbers, spaces, and dashes, e.g. "CIS 3339". Stored upper-case.
const COURSE_ID_PATTERN = /^[A-Z0-9][A-Z0-9 -]*$/;

const courseSchema = new Schema(
  {
    courseId: {
      type: String,
      required: [true, 'Course ID is required.'],
      set: normalizeCourseId,
      minlength: [2, 'Course ID must be at least 2 characters.'],
      maxlength: [20, 'Course ID must be 20 characters or fewer.'],
      match: [COURSE_ID_PATTERN, 'Course ID may only contain letters, numbers, spaces, and dashes (e.g. CIS 3339).'],
    },
    courseName: {
      type: String,
      required: [true, 'Course name is required.'],
      set: collapseSpaces,
      maxlength: [120, 'Course name must be 120 characters or fewer.'],
    },
  },
  {
    collection: 'courses',
    timestamps: true,
    toJSON: jsonOptions(),
  },
);

// Course IDs must be unique. The index is created automatically at startup.
courseSchema.index({ courseId: 1 }, { unique: true, name: 'unique_courseId' });

module.exports = model('Course', courseSchema);
