# Shared by the Celery task and the web server. Keep this module free of heavy imports: the web
# server must not load torch (the task module does).

# Frames sampled per second of video. Each sampled frame stands for 1/FRAME_RATE seconds of
# screen time, which is the unit of the on-screen time estimate (tasks.estimate_on_screen_time).
FRAME_RATE = 10
