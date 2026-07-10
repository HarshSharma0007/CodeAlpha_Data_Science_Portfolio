from PIL import Image
import os

flowers_dir = '/Users/harshsharma/Desktop/CodeAlpha/Iris Flower Classification/frontend/public/flowers'
images = ['setosa.png', 'versicolor.png', 'virginica.png']

def remove_background(img_path):
    img = Image.open(img_path).convert("RGBA")
    data = img.getdata()

    new_data = []
    # Target background color: #0c0a1a -> (12, 10, 26)
    target_r, target_g, target_b = (12, 10, 26)
    tolerance = 25  # Increase tolerance to handle slight gradients/artifacts

    for item in data:
        r, g, b, a = item
        # Calculate distance from target color
        dist = ((r - target_r)**2 + (g - target_g)**2 + (b - target_b)**2)**0.5
        
        if dist < tolerance:
            # Fully transparent for exact matches or very close
            new_data.append((r, g, b, 0))
        elif dist < tolerance + 15:
            # Soft edge blending
            alpha = int(((dist - tolerance) / 15.0) * 255)
            new_data.append((r, g, b, alpha))
        else:
            new_data.append(item)

    img.putdata(new_data)
    img.save(img_path)
    print(f"Processed {img_path}")

for img_name in images:
    path = os.path.join(flowers_dir, img_name)
    if os.path.exists(path):
        remove_background(path)
    else:
        print(f"File not found: {path}")
