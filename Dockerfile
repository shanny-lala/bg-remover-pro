# Use Python 3.11 image
FROM python:3.11

# Set up a new user named "user" with user ID 1000
RUN useradd -m -u 1000 user

# Switch to the "user" user
USER user

# Set home to the user's home directory
ENV HOME=/home/user \
    PATH=/home/user/.local/bin:$PATH

# Set the working directory to the user's home directory
WORKDIR $HOME/app

# Copy the requirements file into the container
COPY --chown=user:user requirements.txt .

# Install dependencies (including U2NET models cache location)
# We set U2NET_HOME to download models into the user directory
ENV U2NET_HOME=$HOME/app/.u2net
RUN mkdir -p $U2NET_HOME

RUN pip install --no-cache-dir --upgrade -r requirements.txt

# Copy the rest of the application code
COPY --chown=user:user . $HOME/app

# Start the Flask app using Gunicorn on port 7860
# using 2 workers and 8 threads for concurrency
CMD ["gunicorn", "--bind", "0.0.0.0:7860", "--workers", "2", "--threads", "8", "--chdir", "backend", "app:app"]
