import { password } from "bun"
import {z} from "zod"

export let zodAuth = z.object({
    username: z.string().min(1, "username"),
    password: z.string().min(6, "minimum 6 lenght required")
})