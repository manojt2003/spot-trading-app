import express, { type NextFunction } from "express"
import { zodAuth } from "../utils/zod-auth"
import bcrypt from "bcrypt"
import {prisma} from "@repo/db"
import { safeParse } from "zod"
import jwt from "jsonwebtoken"
import { JWT_SECRET } from "../utils/jwt"

let app = express()
app.use(express.json())
let port = 3000


export async function signup(req: Request, res: Response, next: NextFunction): Promise<void>  {
    let params = zodAuth.safeParse(req.body)
    if(params.error) {
        return res.status(411).json({
            errors: "Required field invalid"
        })
    }

    let { username, password } = params.data

    let encrypt = await bcrypt.hash(password, 10)
    
    try {
        let savedUser = await prisma.user.create({
            data: {
                name: params.data.username,
                password: encrypt

            }
        })
        res.status(201).json({
            usename: savedUser.name,
            userId: savedUser.id
        })

    } catch (error) {
        res.status(400).json ({
            message: "user already exist"
        })
    }
}


export async function signin(req: Request, res: Response, next: NextFunction): Promise<void> {
    let params = zodAuth.safeParse(req.body)

    if(params.error) {
        //@ts-ignore
        return res.status(401).json ({
            error: params.error
        })
    }
    let {username, password} = params.data

    try {
        let user = await prisma.user.findUniqueOrThrow ({
            where: {
            //@ts-ignore
                username
            }
        })

        let isPasswordCorrect = await bcrypt.compare(password, user.password)

        if(!isPasswordCorrect) {
            return res.status(401).json({
                error: "Invalid Password"
            
            })
        }
        if(!user) {
            return res.status(401).json({
                message: "Not Authorization"
            })
        }

        let token = jwt.sign({
            userId: user?.id
        }, JWT_SECRET)

        res.status(200).json ({
            token
        })

        
    } catch (error) {
        
    }
}

// app.post("/api/v1/signup", (req, res) => {
//     let {username, password} = req.body
    

// })
// app.post("", () => {})
// app.post("", () => {})

// app.listen((port), () => {
//     `Server on the http://localhost:${port}`
// })