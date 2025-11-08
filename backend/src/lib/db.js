import mongoose from "mongoose"; 

export const connectDB=async()=>{
    try{
      const mongoUri = process.env.MONGO_URI;
      if(!mongoUri){
        console.error("MONGO_URI is missing. Add it to your backend/.env file.");
        return;
      }
      const conn=  await mongoose.connect(mongoUri);
       console.log(`Mongodb Connected: ${conn.connection.host}`);
    }catch(error){
     console.error("MongoDB connection error:", error.message || error);
     if(error.code){
       console.error("MongoDB error code:", error.code);
     }
     if(error.reason){
       console.error("MongoDB reason:", error.reason);
     }
     process.exit(1);
    }
}; 