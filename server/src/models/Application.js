const mongoose = require('mongoose');

const PLATFORMS = ['LinkedIn', 'Internshala', 'Unstop', 'Company site', 'Other'];
const STATUSES = ['Applied', 'Online Assessment', 'Interview', 'Offer', 'Rejected'];

const DAY_MS = 24 * 60 * 60 * 1000;

// Returns a new Date that is `days` days after `date` (does not change the original).
function addDays(date, days) {
  return new Date(new Date(date).getTime() + days * DAY_MS);
}

// Last millisecond of today (server time). Used so "today" counts as not in the future.
function endOfToday() {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d;
}

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Company is required'],
      trim: true,
      maxlength: [100, 'Company cannot be longer than 100 characters'],
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      trim: true,
    },
    platform: {
      type: String,
      enum: { values: PLATFORMS, message: '{VALUE} is not a valid platform' },
      default: 'Other',
    },
    stipend: {
      type: Number,
      min: [0, 'Stipend cannot be negative'],
    },
    status: {
      type: String,
      enum: { values: STATUSES, message: '{VALUE} is not a valid status' },
      default: 'Applied',
    },
    dateApplied: {
      type: Date,
      required: [true, 'Date applied is required'],
      validate: {
        validator: (value) => value <= endOfToday(),
        message: 'Date applied cannot be in the future',
      },
    },
    followUp1: Date, // computed: dateApplied + 3 days
    followUp2: Date, // computed: dateApplied + 7 days
    notes: {
      type: String,
      maxlength: [500, 'Notes cannot be longer than 500 characters'],
    },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

// Runs before every .save() (create and save-based updates).
// Only recalculates when dateApplied is new or has changed.
applicationSchema.pre('save', async function () {
  if (this.isModified('dateApplied')) {
    this.followUp1 = addDays(this.dateApplied, 3);
    this.followUp2 = addDays(this.dateApplied, 7);
  }
});

// .save() hooks do NOT run for findByIdAndUpdate, so the PUT route needs this
// second hook to keep follow-up dates correct when dateApplied is edited.
// Note: because of timestamps: true, Mongoose may already have added a $set
// (for updatedAt), so dateApplied can be at the top level OR inside $set.
applicationSchema.pre('findOneAndUpdate', async function () {
  const update = this.getUpdate();
  const dateApplied = update.dateApplied ?? update.$set?.dateApplied;
  if (dateApplied) {
    // this.set() adds these fields to the update's $set safely
    this.set({
      followUp1: addDays(dateApplied, 3),
      followUp2: addDays(dateApplied, 7),
    });
  }
});

const Application = mongoose.model('Application', applicationSchema);

module.exports = Application;
module.exports.PLATFORMS = PLATFORMS;
module.exports.STATUSES = STATUSES;
