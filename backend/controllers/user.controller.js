import User from "../models/user.model.js";
import Profile from "../models/profile.model.js";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { profile } from "console";
import PDFDocument from "pdfkit";
import fs from "fs"; //filesystem
import ConnectionRequest from "../models/connections.model.js";

const convertUserDataToPDF = async (userData) => {
  const doc = new PDFDocument();

  const outputPath = crypto.randomBytes(32).toString("hex") + ".pdf"; //for providing random name to the files so no two files would have the same name
  const stream = fs.createWriteStream("uploads/" + outputPath);

  doc.pipe(stream);

  doc.image(`uploads/${userData.userId.profilePicture}`, {
    align: "center",
    width: 100,
  });

  doc.fontSize(14).text(`Name: ${userData.userId.name}`);
  doc.fontSize(14).text(`Username: ${userData.userId.username}`);
  doc.fontSize(14).text(`Email: ${userData.userId.email}`);
  doc.fontSize(14).text(`Bio: ${userData.bio}`);
  doc.fontSize(14).text(`Current Position: ${userData.currentPost}`);

  doc.fontSize(14).text("Past Work: ");
  userData.pastWork.forEach((work, index) => {
    doc.fontSize(14).text(`Company Name: ${work.company}`);
    doc.fontSize(14).text(`Position: ${work.position}`);
    doc.fontSize(14).text(`Years: ${work.years}`);
  });

  doc.end();

  return outputPath;
};

// registering
export const register = async (req, res) => {
  try {
    const { name, email, password, username } = req.body;

    if (!name || !email || !password || !username)
      return res.status(400).json({ message: "All fields are Required!" });

    const user = await User.findOne({
      email,
    });

    if (user) return res.status(400).json({ message: "User Already Exists" });

    const hashPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email,
      password: hashPassword,
      username,
    });

    await newUser.save();

    const profile = new Profile({ userId: newUser._id }); // ._id is defined by Mongoose itself

    await profile.save();

    return res.json({ message: "User created!" });

    //
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/* Used it to save the profile explicitly as forgot save it earlier */
// export const saveProfile = async (req, res) => {
//   try {
//     const { token } = req.body;
//     const user = await User.findOne({ token: token });
//     if (!user) {
//       return res.status(404).json({ message: "User Not Found!" });
//     }
//     const existingProfile = await Profile.findOne({ userId: user._id });
//     if (existingProfile) {
//       return res.status(409).json({ message: "Profile already exists!" });
//     }
//     const profile = new Profile({
//       userId: user._id,
//     });
//     await profile.save();
//     return res.send(200).json({ message: "Profile saved" });
//   } catch (error) {
//     return res.status(500).json({ message: error.message });
//   }
// };

//logining in
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: "All fields are Required!" });

    const user = await User.findOne({
      email,
    });

    if (!user) return res.status(404).json({ message: "User does not exist!" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Credentials Invalid" });

    const token = crypto.randomBytes(32).toString("hex");

    await User.updateOne({ _id: user._id }, { token }); // token is alias/shorthand syntax of using token: token

    return res.json({ token: token });
    //
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

//uploading profile picture
export const uploadProfilePicture = async (req, res) => {
  try {
    const { token } = req.body;

    const user = await User.findOne({ token: token });

    if (!user) {
      res.status(404).json({ message: "User Not Found!" });
    }

    user.profilePicture = req.file.filename;

    await user.save();

    return res.json({ message: "Profile photo updated!" });

    //
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/*  one way for updating the Profile (like bio , education and all)  */
// export const updateUserProfile = async (req, res) => {
//   try {
//     const { token, bio, currentPost, pastWork, education } = req.body;
//     const user = await User.findOne({ token: token });
//     if (!user) {
//       return res.status(404).json({ message: "User Not Found" });
//     }
//     const profile = await Profile.findOne({ userId: user._id });
//     if (!profile) {
//       return res.status(404).json({ message: "Profile Not Found" });
//     }
//     profile.bio = bio;
//     profile.currentPost = currentPost;
//     profile.pastWork = pastWork;
//     profile.education = education;
//     await profile.save();
//     return res.json({ message: "Profile Updated!" });
//     //
//   } catch (error) {
//     return res.status(500).json({ message: error.message });
//   }
// };

/*  another way of it (guarantees security)  [this is just for username and email]  */
export const updateUserProfile = async (req, res) => {
  try {
    const { token, ...newUserData } = req.body; // ...newUserData is a spread operator
    const user = await User.findOne({ token: token });

    if (!user) {
      return res.status(404).json({ message: "User Not Found" });
    }

    const { username, email } = newUserData;

    const existingUser = await User.findOne({ $or: [{ username }, { email }] });

    if (existingUser) {
      if (existingUser || String(existingUser._id) !== String(user._id)) {
        return res.status(400).json({ message: "User already exists" });
      }
    }

    Object.assign(user, newUserData); // functions/methods of Objects are really useful

    //
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// fetching the user and its profile details
export const getUserAndProfile = async (req, res) => {
  try {
    const { token } = req.body;
    const user = await User.findOne({ token: token });

    if (!user) {
      return res.status(404).json({ message: "User Not Found" });
    }

    const userProfile = await Profile.findOne({ userId: user._id }).populate(
      // .populate() is used to take all the fields(untill specified to take specifc fields) of the foreign ref and show them here instead of only showing the ObjectId
      "userId",
      "name email username profilePicture"
    );

    return res.json(userProfile);
    //
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/* another way of inserting the Profile data i.e. bio education and all*/
export const updateProfiledata = async (req, res) => {
  try {
    const { token, ...newProfiledata } = req.body;

    const user = await User.findOne({ token: token });

    if (!user) {
      return res.status(404).json({ message: "User Not Found" });
    }

    const profileToUpdate = await Profile.findOne({ userId: user._id });
    if (!profileToUpdate) {
      return res.status(404).json({ message: "Profile does not exist!" });
    }

    Object.assign(profileToUpdate, newProfiledata);

    await profileToUpdate.save();

    return res.json({ message: "Profile Updated" });

    //
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// getting all users profile
export const getAllUserProfile = async (req, res) => {
  try {
    const profiles = await Profile.find().populate(
      "userId",
      "name username email profilePicture"
    );

    if (profiles.length === 0) {
      return res.status(404).json({ message: "No profiles found." });
    }

    return res.json({ profiles });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const downloadProfile = async (req, res) => {
  try {
    const user_id = req.query.id; //pass the userId not the profile _id

    const profile = await Profile.findOne({ userId: user_id }).populate(
      "userId",
      "name username email profilePicture"
    );

    if (!profile) {
      return res
        .status(404)
        .json({ message: "No profile found for this user." });
    }

    let outputPath = await convertUserDataToPDF(profile);

    return res.json({ message: outputPath });
    //
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const sendConnectionRequest = async (req, res) => {
  const { token, connectionId } = req.body;

  try {
    const user = await User.findOne({ token: token });

    if (!user) {
      return res.status(404).json({ message: "User Not Found" });
    }

    const connectionUser = await User.findOne({ _id: connectionId });

    if (!connectionUser) {
      return res.status(404).json({ message: "Connection User Not Found" });
    }

    const existingRequest = await ConnectionRequest.findOne({
      userId: user._id,
      connectionId: connectionUser._id,
    });

    if (existingRequest) {
      return res.status(400).json({ message: "Request Already Sent!" });
    }

    const request = new ConnectionRequest({
      userId: user._id,
      connectionId: connectionUser._id,
    });

    await request.save();

    return res.json({ message: "Request Sent" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getMyConnectionRequests = async (req, res) => {
  const { token } = req.body;
  try {
    const user = await User.findOne({ token: token });

    if (!user) {
      return res.status(404).json({ message: "User Not Found!" });
    }

    const connectionRequests = await ConnectionRequest.find({
      userId: user._id,
    }).populate("connectionId", "name username email profilePicture");

    return res.json(connectionRequests);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getUserGotConnectionRequests = async (req, res) => {
  const { token } = req.body;
  try {
    const user = await User.findOne({ token });
    if (!user) {
      return res.status(404).json({ message: "User Not Found!" });
    }

    const connections = await ConnectionRequest.find({
      connectionId: user._id,
    }).populate("userId", "name username email profilePicture");

    return res.json(connections);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const acceptConnnectionRequest = async (req, res) => {
  const { token, requesId, action_type } = req.body;
  try {
    const user = await User.findOne({ token });
    if (!user) {
      return res.status(404).json({ message: "User Not Found!" });
    }

    const connection = await ConnectionRequest.findOne({ _id: requesId });

    if (!connection) {
      return res.status(404).json({ message: "Connection not found!" });
    }

    if (action_type === "accept") {
      connection.status_accepted = true;
    } else {
      connection.status_accepted = false;
    }

    await connection.save();
    return res.json({ message: "Request Updated" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
