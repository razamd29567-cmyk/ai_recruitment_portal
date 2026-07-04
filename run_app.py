import os
import sys
import importlib

# Make sure this directory is on sys.path so local imports work
sys.path.insert(0, os.path.dirname(__file__))

# Import the app module from the intended folder
app_mod = importlib.import_module('app')

# Prefer a top-level `app` object, otherwise use a factory `create_app()`
app = getattr(app_mod, 'app', None)
if app is None:
    create_app = getattr(app_mod, 'create_app', None)
    if callable(create_app):
        app = create_app()

if __name__ == '__main__':
    # Call init_db() if available (some app.py define it)
    init_db = getattr(app_mod, 'init_db', None)
    if callable(init_db):
        try:
            init_db()
        except Exception:
            pass

    if app is None:
        raise RuntimeError('No Flask `app` found in app.py')

    app.run(debug=True, port=5000)
