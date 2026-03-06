FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# Dépendances système
RUN apt-get update && apt-get install -y --no-install-recommends \
    nmap \
    whois \
    dnsutils \
    git \
    curl \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Installer Sherlock
WORKDIR /opt
RUN git clone https://github.com/sherlock-project/sherlock.git

WORKDIR /opt/sherlock
RUN pip install --no-cache-dir .

# Rendre sherlock accessible globalement
RUN ln -s /opt/sherlock/sherlock_project/sherlock.py /usr/local/bin/sherlock

# App backend
WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Sécurité
RUN useradd -m omniuser
USER omniuser

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]