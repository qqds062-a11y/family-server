const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const cors = require('cors');
require('dotenv').config();

const Family = require('./models/Family');

const app = express();

// إعداد CORS للسماح بالطلبات من أي مصدر (مهم لتطبيق Flutter)
app.use(cors());

// توصيل Express بقاعدة بيانات MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('Could not connect to MongoDB:', err));

// إعداد multer لتخزين الصور في مجلد 'uploads'
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // اسم ملف فريد
  },
});

const upload = multer({ storage: storage });

// تقديم مجلد 'uploads' كمسار ثابت
app.use('/uploads', express.static('uploads'));

// نقطة النهاية (Endpoint) لإنشاء عائلة جديدة
app.post('/api/families/create', upload.single('image'), async (req, res) => {
  try {
    const { name, bio, type, userId } = req.body;
    const image = req.file;

    // التحقق من البيانات المطلوبة
    if (!name || !image) {
      return res.status(400).json({ message: 'الاسم والصورة مطلوبان.' });
    }

    // التحقق من وجود عائلة بنفس الاسم
    const existingFamily = await Family.findOne({ name });
    if (existingFamily) {
      return res.status(409).json({ message: 'يوجد بالفعل عائلة بهذا الاسم.' });
    }

    const newFamily = new Family({
      name,
      bio,
      type,
      image: `/uploads/${image.filename}`, // حفظ مسار الصورة النسبي
      members: [userId], // إضافة المستخدم الذي أنشأ العائلة كأول عضو
    });

    await newFamily.save();

    res.status(200).json({
      message: 'تم إنشاء العائلة بنجاح!',
      family: newFamily,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'حدث خطأ غير متوقع في الخادم.' });
  }
});

// نقطة النهاية (Endpoint) لجلب جميع العائلات
app.get('/api/families', async (req, res) => {
  try {
    const families = await Family.find({});
    // يمكنك تعديل البيانات قبل إرسالها إذا أردت
    const formattedFamilies = families.map(family => ({
      _id: family._id,
      name: family.name,
      bio: family.bio,
      image: family.image,
      // تأكد من أن حقل الأعضاء متاح
      members: family.members, 
    }));
    res.status(200).json(formattedFamilies);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'فشل في جلب العائلات.' });
  }
});

// تشغيل السيرفر
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server is running on port ${port}`));