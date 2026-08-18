from fastapi import APIRouter
from data_loader import load_countries

router = APIRouter()


@router.get("/countries")
async def get_countries():
    """Return the full list of supported countries with flag and legal system info."""
    return load_countries()
