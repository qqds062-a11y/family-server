const mongoose = require('mongoose');

const familySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    unique: true,
  },
  bio: {
    type: String,
    trim: true,
    default: '',
  },
  type: {
    type: String,
    enum: ['دردشة', 'صداقة', 'غناء', 'ألعاب', 'تعارف'],
    required: true,
  },
  image: {
    type: String, // مسار الصورة في السيرفر
    required: true,
  },
  // هنا يمكنك إضافة المزيد من الحقول مثل أعضاء العائلة
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // افتراض أن لديك نموذج 'User'
  }],
}, {
  timestamps: true,
});

const Family = mongoose.model('Family', familySchema);

module.exports = Family;