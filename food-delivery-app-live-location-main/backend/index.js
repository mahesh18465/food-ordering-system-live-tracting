import express from "express"
import dotenv from "dotenv"
dotenv.config()
import connectDb from "./config/db.js"
import cookieParser from "cookie-parser"
import authRouter from "./routes/auth.routes.js"
import cors from "cors"
import userRouter from "./routes/user.routes.js"

import itemRouter from "./routes/item.routes.js"
import shopRouter from "./routes/shop.routes.js"
import orderRouter from "./routes/order.routes.js"
import aiChatRouter from "./routes/aiChat.routes.js"
import chatRouter from "./routes/chat.routes.js"
import http from "http"
import { Server } from "socket.io"
import { socketHandler } from "./socket.js"
import { format } from 'util';

// Enable detailed error logging in production
if (process.env.NODE_ENV === 'production' || !process.env.NODE_ENV) {
    console.log = (...args) => {
        process.stdout.write(new Date().toISOString() + ' - ');
        process.stdout.write(format(...args) + '\n');
    };
    console.error = (...args) => {
        process.stderr.write(new Date().toISOString() + ' - ERROR - ');
        process.stderr.write(format(...args) + '\n');
    };
}

const app=express()
const server=http.createServer(app)

const io=new Server(server,{
   cors:{
    origin:process.env.CLIENT_URL || "http://localhost:5173",
    credentials:true,
    methods:['POST','GET']
}
})

app.set("io",io)


const port=process.env.PORT || 5000
app.use(cors({
    origin:process.env.CLIENT_URL || "http://localhost:5173",
    credentials:true
}))
app.use(express.json())
app.use(cookieParser())
app.use("/api/auth",authRouter)
app.use("/api/user",userRouter)
app.use("/api/shop",shopRouter)
app.use("/api/item",itemRouter)
app.use("/api/order",orderRouter)
app.use("/api/ai-chat",aiChatRouter)
app.use("/api/chat",chatRouter)

socketHandler(io)

// Global error handlers
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    // Application specific logging, throwing an error, or other logic here
});

process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception thrown:', error);
    process.exit(1);
});

server.listen(port,()=>{
    connectDb()
    console.log(`server started at ${port}`)
})