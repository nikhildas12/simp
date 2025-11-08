import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.route.js";
import userRoutes from "./routes/user.route.js";
import chatRoutes from "./routes/chat.route.js";
import { connectDB } from "./lib/db.js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
const app=express();
const PORT=process.env.PORT || 5001;
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

// Simple dev request logger
if (process.env.NODE_ENV !== "production") {
    app.use((req, res, next) => {
        console.log(`${req.method} ${req.originalUrl}`);
        next();
    });
}

app.use(cors({
    origin: ["http://localhost:5173", "http://localhost:5174"], // Frontend URLs
    credentials: true
}));

 
app.use("/api/auth",authRoutes)
 
app.use("/api/users",userRoutes)

app.use("/api/chat",chatRoutes)

if(process.env.NODE_ENV==="production"){
    app.use(express.static(path.join(__dirname,"../../frontend/dist")));
    app.get("*",(req,res)=>{
        res.sendFile(path.join(__dirname,"../../frontend/dist/index.html"))
    })
}

// Health endpoint
app.get("/api/health", (req, res) => {
    res.status(200).json({ ok: true, env: process.env.NODE_ENV || "development" });
});
// Handle malformed JSON bodies gracefully
app.use((err, req, res, next) => {
    if (err && err.type === 'entity.parse.failed') {
        return res.status(400).json({ message: "Invalid JSON in request body" });
    }
    if (err instanceof SyntaxError && 'body' in err) {
        return res.status(400).json({ message: "Invalid JSON in request body" });
    }
    next(err);
});
app.listen(PORT,()=>{
    console.log(`server is runnning on port ${PORT}`);
    connectDB();
});