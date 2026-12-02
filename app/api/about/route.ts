
export async function GET() {
    const data = {
        "productName": "EzDestiny",
        "version": "1.2.0",
        "status": "Working",
        "madeby": {
            "developer": "Yash Jangid",
            "Portfolio": "https://yash-the-one.vercel.app/"
        }
    }
    return Response.json({ data }, {
        status: 200
    })
} 