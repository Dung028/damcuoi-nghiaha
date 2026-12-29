import {submit} from '../rsvp.js'

export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 try{res.statusCode=await submit(req)}catch{res.statusCode=503}
 res.end()
}
