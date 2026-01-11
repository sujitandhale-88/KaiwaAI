import express from "express";
import 'dotenv/config';
import cors from "cors";
import mongoose from "mongoose";
import ChatRoutes from "./routers/chat.js";
import AuthRoutes from "./routers/auth.js";

const app = express();
const port  = process.env.PORT || 8080;

app.use(express.json());
app.use(cors({
    origin: "*",
}));
app.use(express.urlencoded({ extended: true }));


app.use("/api", ChatRoutes);
app.use("/api", AuthRoutes);

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.DB_URI);
        console.log("Successfully connected with db!");
    } catch(error) {
        console.log("Occured error while connecting with db: " + error);
    }

};

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
    connectDB();
});
