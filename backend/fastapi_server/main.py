from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import jwt
import datetime
from typing import Optional

app = FastAPI(title="JWT Utility Core Services (FastAPI)")

# Enable CORS for frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SECRET_KEY = "qwertyuiopasdfghjklzxcvbnmQWERTYUIOPASDFGHJKLZXCVBNM0987654321"
ALGORITHM = "HS256"

class TokenGenerationRequest(BaseModel):
    val1: Optional[str] = ""
    val2: Optional[str] = ""
    val3: Optional[str] = ""

class TokenDecodeRequest(BaseModel):
    token: str

@app.get("/")
def read_root():
    return {"code": 200, "message": "FastAPI JWT server started successfully!"}

@app.post("/authservice/generateCustomToken")
def generate_custom_token(payload: TokenGenerationRequest):
    try:
        # Create token payload with 24 hours expiration
        exp_time = datetime.datetime.utcnow() + datetime.timedelta(hours=24)
        claims = {
            "val1": payload.val1,
            "val2": payload.val2,
            "val3": payload.val3,
            "exp": exp_time,
            "iat": datetime.datetime.utcnow()
        }
        token = jwt.encode(claims, SECRET_KEY, algorithm=ALGORITHM)
        return {"code": 200, "token": token}
    except Exception as e:
        return {"code": 500, "message": str(e)}

@app.post("/authservice/decodeCustomToken")
def decode_custom_token(payload: TokenDecodeRequest):
    try:
        token = payload.token
        if not token:
            return {"code": 400, "message": "Token is empty or null"}
        
        # Decode and verify the signature and expiration
        decoded = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        
        # Extract val1, val2, val3
        extracted = {
            "val1": decoded.get("val1", ""),
            "val2": decoded.get("val2", ""),
            "val3": decoded.get("val3", "")
        }
        return {"code": 200, "data": extracted}
    except jwt.ExpiredSignatureError as e:
        return {"code": 400, "message": f"Token has expired: {str(e)}"}
    except jwt.InvalidSignatureError as e:
        return {"code": 400, "message": f"Signature verification failed: {str(e)}"}
    except jwt.DecodeError as e:
        return {"code": 400, "message": f"Token decoding failed (malformed token): {str(e)}"}
    except jwt.InvalidTokenError as e:
        return {"code": 400, "message": f"Invalid token: {str(e)}"}
    except Exception as e:
        return {"code": 400, "message": f"An error occurred: {str(e)}"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=True)
