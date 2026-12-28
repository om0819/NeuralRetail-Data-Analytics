FROM python:3.12-slim
WORKDIR /srv
COPY requirements/base.txt .
RUN --mount=type=secret,id=ca,target=/run/secrets/ca if [ -f /run/secrets/ca ]; then export PIP_CERT=/run/secrets/ca; fi; pip install --no-cache-dir -r base.txt
COPY --chown=65534:65534 app app
USER 65534
CMD ["uvicorn","app.main:app","--host","0.0.0.0","--port","8000"]
