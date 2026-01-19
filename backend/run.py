# run.py
from app import create_app, db

app, socketio = create_app()

if __name__ == "__main__":
    socketio.run(app, debug=True, allow_unsafe_werkzeug=True)

@app.shell_context_processor
def make_shell_context():
    return {"db": db}
