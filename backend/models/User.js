const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, maxlength: 60, default: "" },
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 24,
      match: [/^[a-z0-9_.]+$/, "Username can only use letters, numbers, _ and ."],
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Enter a valid email"],
    },
    password: { type: String, required: true, minlength: 6, select: false },
    bio: { type: String, maxlength: 160, default: "" },
    profilePic: { type: String, default: "" },
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

userSchema.methods.toPublic = function () {
  return {
    _id: this._id,
    name: this.name,
    username: this.username,
    email: this.email,
    bio: this.bio,
    profilePic: this.profilePic,
    followers: this.followers,
    following: this.following,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model("User", userSchema);
