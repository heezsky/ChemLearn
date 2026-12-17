# ChemLearn — Chemistry Learning Hub

ChemLearn is a web-based chemistry learning hub with two user roles: **Student** and **Administrator**.

- **Students** open a topic (Middle School, High School, Advanced, or the Introduction cluster) to see its Texts, Videos, Pathways, and Simulations together. Topics are defined in `static/topics.json`.
- **Administrators** can sign in to the administrator dashboard and review the published learning resources.

This version has no queue, priority classification, ticketing workflow, or staff role.

## Learning materials

The `static/modules/` folder contains the PDF learning resources supplied with the project. The catalogue is maintained in `static/modules.json`. The Video Lessons page contains selected public YouTube chemistry lessons embedded from Tyler DeWitt's channel. Videos are streamed from YouTube and require an internet connection; they are not stored in the project ZIP.

## Run locally

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

Open http://127.0.0.1:5000.

## Administrator login

For a local demo, the default administrator credentials are:

- Username: `admin`
- Password: `chem123`

For deployment, set your own credentials in `.env` using `ADMIN_USERNAME` and `ADMIN_PASSWORD`. Also set a strong `FLASK_SECRET_KEY`.

## Add or update PDF learning resources

1. Place the PDF file in `static/modules/`.
2. Add an entry to `static/modules.json` with its display `title`, `level`, and exact `file` name.
3. Use one of these categories: `General`, `Learning Path`, `Middle School`, `High School`, or `Advanced`.

## Project structure

- `app.py` — Flask application entry point.
- `backend/` — application setup, configuration, and role routes.
- `index.html`, `styles.css`, `app.js` — frontend interface.
- `static/modules.json` — PDF resource catalogue.
- `static/modules/` — PDF learning materials.

The application does not include student account registration or individual student sign-in; students can access the published learning library directly.
