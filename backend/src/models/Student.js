const { Schema, model } = require('mongoose');
const jsonOptions = require('./jsonOptions');
const { asTrimmedString, collapseSpaces, normalizeStudentId } = require('../utils/normalize');

const STUDENT_ID_PATTERN = /^\d{1,10}$/;
// 7 to 15 digits; digits, spaces, dashes, dots, parentheses, and a leading + are allowed.
const PHONE_PATTERN = /^(?=(?:\D*\d){7,15}\D*$)\+?[0-9().\-\s]+$/;
const ZIP_PATTERN = /^\d{5}(?:-\d{4})?$/;

const studentSchema = new Schema(
  {
    studentId: {
      type: String,
      required: [true, 'Student ID is required.'],
      set: normalizeStudentId,
      match: [STUDENT_ID_PATTERN, 'Student ID must be 1 to 10 digits (e.g. 1001).'],
    },
    name: {
      type: String,
      required: [true, 'Name is required.'],
      set: collapseSpaces,
      maxlength: [100, 'Name must be 100 characters or fewer.'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required.'],
      set: asTrimmedString,
      match: [PHONE_PATTERN, 'Phone must contain 7 to 15 digits (e.g. 555-1234 or 713-555-1234).'],
    },
    zip: {
      type: String,
      required: [true, 'ZIP code is required.'],
      set: asTrimmedString,
      match: [ZIP_PATTERN, 'ZIP code must be 5 digits (e.g. 77004) or ZIP+4 (e.g. 77004-1234).'],
    },
  },
  {
    collection: 'students',
    timestamps: true,
    toJSON: jsonOptions(),
  },
);

// Student IDs must be unique. The index is created automatically at startup.
studentSchema.index({ studentId: 1 }, { unique: true, name: 'unique_studentId' });
// Speeds up name searches and sorting.
studentSchema.index({ name: 1 }, { name: 'name_lookup' });

module.exports = model('Student', studentSchema);
