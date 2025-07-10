import mongoose from "mongoose";

const connectionRequest = mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  connectionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  status_accepted: {
    type: Boolean,
    default: null, // null means in wait , false - rejected , true - accepted
  },
});

const ConnectionRequest = mongoose.model(
  "ConnectionRequest",
  connectionRequest
);

export default ConnectionRequest;
