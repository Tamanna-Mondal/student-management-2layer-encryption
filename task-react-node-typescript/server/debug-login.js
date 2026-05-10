const CryptoJS = require('crypto-js');

// Test email hash generation
const testEmail = 'test@example.com'; // Replace with your actual email

console.log('\n=== EMAIL HASH TEST ===');
console.log('Email:', testEmail);
console.log('SHA256 Hash:', CryptoJS.SHA256(testEmail).toString());

console.log('\n=== CHECK YOUR MONGODB ===');
console.log('Run this in mongosh:');
console.log('use student_crud');
console.log('db.students.find({}, {email: 1, emailHash: 1})');
console.log('\nCompare the emailHash values above with what you see in MongoDB');
