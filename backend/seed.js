// Optional: fills the database with a few demo accounts and posts.
// Run with:  npm run seed      (password for every demo account: demo1234)
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Post = require("./models/Post");

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const password = await bcrypt.hash("demo1234", 10);
  const people = [
    { name: "Aarav Sharma", username: "aarav", bio: "Photographer · Chennai" },
    { name: "Diya Reddy", username: "diya", bio: "Designer who codes" },
    { name: "Rahul Verma", username: "rahul", bio: "Cricket, coffee and code" },
  ];
  const users = [];
  for (const p of people) {
    const u = await User.findOneAndUpdate(
      { username: p.username },
      { ...p, email: `${p.username}@demo.socialhub`, password },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    users.push(u);
  }
  await Post.create([
    { author: users[0]._id, content: "Sunset at Marina Beach tonight was unreal 🌅" },
    { author: users[1]._id, content: "Shipped my first design system today. Feedback welcome!" },
    { author: users[2]._id, content: "Who's watching the match this weekend? 🏏" },
  ]);
  console.log("Seeded demo users: aarav, diya, rahul (password: demo1234)");
  await mongoose.disconnect();
})();
