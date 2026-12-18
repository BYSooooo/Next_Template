import { Controller } from "@nestjs/common";

interface AuthRequest {
    user? : { id : string, role? : string};
}
