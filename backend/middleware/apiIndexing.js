// Indexing control is separate from authentication and authorisation.
export const apiIndexing=(_req,res,next)=>{res.set('X-Robots-Tag','noindex, nofollow');next();};
