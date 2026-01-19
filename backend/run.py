# run.py
from app import create_app, socketio
from app.db.database import db

app = create_app()

@app.shell_context_processor
def make_shell_context():
    return {"db": db}

if __name__ == "__main__":
    socketio.run(app, debug=True)
