import { Router } from "express";
import {
  acceptConnnectionRequest,
  downloadProfile,
  getAllUserProfile,
  getMyConnectionRequests,
  getUserAndProfile,
  getUserGotConnectionRequests,
  login,
  register,
  sendConnectionRequest,
  updateProfiledata,
  // saveProfile,
  updateUserProfile,
  uploadProfilePicture,
} from "../controllers/user.controller.js";
import multer from "multer";

const router = Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads");
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  },
});

const upload = multer({ storage: storage });

router
  .route("/update_profile_picture")
  .post(upload.single("profile_picture"), uploadProfilePicture);

router.route("/register").post(register);
router.route("/login").post(login);
router.route("/user_update").post(updateUserProfile);
router.route("/get_user_and_profile").get(getUserAndProfile);
// router.route("/save_profile").post(saveProfile);
router.route("/update_profile_data").post(updateProfiledata);
router.route("/user/get_all_users").get(getAllUserProfile);
router.route("/user/download_resume").get(downloadProfile);
router.route("/user/send_connection_request").post(sendConnectionRequest);
router.route("/user/get_connection_request").get(getMyConnectionRequests);
router.route("/user/user_connection_request").get(getUserGotConnectionRequests);
router.route("/user/accept_connection_request").post(acceptConnnectionRequest);
export default router;
