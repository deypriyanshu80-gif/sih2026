const mongoose= require("mongoose");
const Schema = mongoose.Schema;
const dataSchema= new Schema({
    tremor_score:{
        type:Number
    },
     frequency:{
        type:Number
    },
     analysis:{
        type:String
    },
     thumb:{
        type:Number
    },index:
     {
        type:Number
    },
     middle:{
        type:Number
    },
     ring:{
        type:Number
    },
     little:{
        type:Number
    },
    timestamp: {
         type: Date,
          default: Date.now ,
        },

},
{
timeseries: {
        timeField: 'timestamp',
        granularity: 'seconds'
      }
    }
)
const Data=mongoose.model("Data",dataSchema);
module.exports=Data;