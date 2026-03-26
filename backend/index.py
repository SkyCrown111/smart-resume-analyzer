from app.main import app

def handler(environ, start_response):
    return app(environ, start_response)
