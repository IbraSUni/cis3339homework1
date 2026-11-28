/**
 * Controls how documents are serialized in API responses.
 * Students and courses are identified by their natural keys (studentId / courseId),
 * so their internal Mongo _id is hidden. Enrollments expose `id` so a single
 * enrollment can be removed with DELETE /api/enrollments/:id.
 */
function jsonOptions({ exposeId = false } = {}) {
  return {
    virtuals: exposeId,
    versionKey: false,
    transform(_doc, ret) {
      delete ret._id;
      return ret;
    },
  };
}

module.exports = jsonOptions;
