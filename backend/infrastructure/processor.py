import io
import base64
import numpy as np
from PIL import Image
from rembg import remove, new_session
from core.interfaces import ImageProcessorInterface

class RembgProcessor(ImageProcessorInterface):
    def __init__(self):
        # Create the session ONCE at startup to avoid memory leaks and hanging requests
        # Utilisation de isnet-general-use pour une qualité quasi-parfaite sur les logos
        self.session = new_session("isnet-general-use")

    def remove_background(self, image_bytes: bytes):
        # Activation de l'alpha matting avec des seuils agressifs pour les arêtes propres
        result_bytes = remove(
            image_bytes,
            session=self.session,
            post_process_mask=True,
            alpha_matting=True,
            alpha_matting_foreground_threshold=240,
            alpha_matting_background_threshold=10,
            alpha_matting_erode_size=10
        )
        img = Image.open(io.BytesIO(result_bytes)).convert("RGBA")
        
        # Post-processing: clean up any residual near-white pixels
        img = self._clean_white_residue(img)
        
        return img

    def _clean_white_residue(self, img):
        """Remove near-white pixels that have semi-transparent alpha (white residue artifacts)."""
        data = np.array(img)
        r, g, b, a = data[:,:,0], data[:,:,1], data[:,:,2], data[:,:,3]
        
        # Find pixels that are near-white AND not fully opaque (= residual white haze)
        # Using aggressive thresholds to catch even faint residue
        is_near_white = (r > 220) & (g > 220) & (b > 220)
        is_not_fully_opaque = a < 250
        mask = is_near_white & is_not_fully_opaque
        
        # Make those pixels fully transparent
        data[mask, 3] = 0
        
        return Image.fromarray(data)

    def convert_format(self, img_rgba, target_format: str):
        output_io = io.BytesIO()
        
        if target_format == 'png':
            img_rgba.save(output_io, format='PNG')
            return output_io.getvalue(), 'image/png'
            
        elif target_format == 'jpeg':
            background = Image.new("RGB", img_rgba.size, (255, 255, 255))
            background.paste(img_rgba, mask=img_rgba.split()[3])
            background.save(output_io, format='JPEG', quality=95)
            return output_io.getvalue(), 'image/jpeg'
            
        elif target_format == 'svg':
            img_rgba.save(output_io, format='PNG')
            b64 = base64.b64encode(output_io.getvalue()).decode()
            svg_data = f'<svg xmlns="http://www.w3.org/2000/svg" width="{img_rgba.width}" height="{img_rgba.height}">'
            svg_data += f'<image href="data:image/png;base64,{b64}" width="{img_rgba.width}" height="{img_rgba.height}"/></svg>'
            return svg_data.encode(), 'image/svg+xml'
        
        return None, None
