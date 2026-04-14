from flask import request, send_file, jsonify
import io

def setup_routes(app, use_case):
    @app.route('/api/process', methods=['POST'])
    def process_image():
        if 'image' not in request.files:
            return jsonify({"error": "No image"}), 400
        
        file = request.files['image']
        fmt = request.form.get('format', 'png')
        
        try:
            image_data, mimetype = use_case.execute(file.read(), fmt)
            return send_file(
                io.BytesIO(image_data),
                mimetype=mimetype,
                as_attachment=True,
                download_name=f"result.{fmt}"
            )
        except Exception as e:
            return jsonify({"error": str(e)}), 500
