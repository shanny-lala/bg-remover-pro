from abc import ABC, abstractmethod

class ImageProcessorInterface(ABC):
    @abstractmethod
    def remove_background(self, image_bytes: bytes) -> object:
        """Doit retourner une instance PIL.Image en mode RGBA"""
        ...

    @abstractmethod
    def convert_format(self, img_rgba, target_format: str) -> tuple:
        """Retourne (bytes, mimetype)"""
        ...
