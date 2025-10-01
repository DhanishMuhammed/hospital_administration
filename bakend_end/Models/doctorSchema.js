

const mongoose=require("mongoose")

const doctorSchema=mongoose.Schema({
    doctorname:{
        type:String,
        required:true,
        trim:true
    },
   
    dipartment:{
        type:String,
        required:true
    },
    history:{
        type:Number,
        required:true
    },
 
});

module.exports=mongoose.model("doctors",doctorSchema)