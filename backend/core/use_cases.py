class RemoveBackgroundUseCase:
    def __init__(self, processor):
        self.processor = processor

    def execute(self, image_bytes, target_format):
        img_rgba = self.processor.remove_background(image_bytes)
        return self.processor.convert_format(img_rgba, target_format)
