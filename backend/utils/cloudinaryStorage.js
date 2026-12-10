import {randomUUID} from 'node:crypto';
import {pipeline} from 'node:stream';

// Minimal Multer storage adapter for the current Cloudinary SDK. The retired
// third-party adapter pins an SDK version with a published security advisory.
export function cloudinaryStorage(client, params) {
  return {
    _handleFile(_req, file, callback) {
      const id=randomUUID();
      file.filename=params.folder+'/'+id;
      let settled=false;
      const finish=(error,result)=>{
        if(settled) return;
        settled=true;callback(error,result);
      };
      try {
        const output=client.uploader.upload_stream({...params,public_id:id,resource_type:'image'},(error,result)=>{
          if(error) return finish(error);
          if(settled) {
            // An upload that completes after its input failed must not be orphaned.
            client.uploader.destroy(result.public_id,{resource_type:'image'}).catch(()=>{});
            return;
          }
          finish(null,{path:result.secure_url,filename:result.public_id,size:result.bytes});
        });
        pipeline(file.stream,output,error=>{if(error)finish(error);});
      } catch(error) {
        file.stream.resume();
        finish(error);
      }
    },
    _removeFile(_req,file,callback) {
      if(!file.filename) return callback(null);
      client.uploader.destroy(file.filename,{resource_type:'image'})
        .then(()=>callback(null),callback);
    }
  };
}
