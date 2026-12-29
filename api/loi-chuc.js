import {guestbook} from '../wishes.js'

export default async function handler(req,res){
 const end=(status,body='')=>{res.statusCode=status;res.end(body)}
 try{await guestbook(req,res,end)}catch{end(503)}
}
