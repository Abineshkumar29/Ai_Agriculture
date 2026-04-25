import os

# Fix Windows long path issue by moving cache to a very short path
os.environ["KAGGLEHUB_CACHE"] = "D:\\k"

# Monkeypatch zipfile to support long paths on Windows
import zipfile
original_extract = zipfile.ZipFile._extract_member
def patched_extract(self, member, targetpath, pwd):
    if os.name == 'nt' and not targetpath.startswith('\\\\?\\'):
        targetpath = '\\\\?\\' + os.path.abspath(targetpath)
    return original_extract(self, member, targetpath, pwd)
zipfile.ZipFile._extract_member = patched_extract

import kagglehub
import tensorflow as tf
from tensorflow.keras import layers, models
from tensorflow.keras.applications import MobileNetV2
import json
import ssl

# Ensure SSL works for downloading weights if needed
ssl._create_default_https_context = ssl._create_unverified_context

def main():
    print("Downloading Kaggle dataset: vipoooool/new-plant-diseases-dataset")
    # Download latest version
    path = kagglehub.dataset_download("vipoooool/new-plant-diseases-dataset")
    print(f"Dataset downloaded to: {path}")

    # The dataset typically contains these subfolders: 
    # 'New Plant Diseases Dataset(Augmented)' -> 'New Plant Diseases Dataset(Augmented)' -> 'train' and 'valid'
    # We need to find the train and valid paths dynamically
    base_dir = path
    # Look for 'train' and 'valid' recursively
    train_dir = None
    valid_dir = None
    
    for root, dirs, files in os.walk(base_dir):
        if 'train' in dirs and train_dir is None:
            train_dir = os.path.join(root, 'train')
        if 'valid' in dirs and valid_dir is None:
            valid_dir = os.path.join(root, 'valid')
            
    if not train_dir or not valid_dir:
        print("Could not find 'train' or 'valid' directories automatically. Trying fallback structure...")
        train_dir = os.path.join(path, "New Plant Diseases Dataset(Augmented)", "New Plant Diseases Dataset(Augmented)", "train")
        valid_dir = os.path.join(path, "New Plant Diseases Dataset(Augmented)", "New Plant Diseases Dataset(Augmented)", "valid")
        if not os.path.exists(train_dir):
            print(f"Error: {train_dir} does not exist.")
            return

    print(f"Train directory: {train_dir}")
    print(f"Valid directory: {valid_dir}")

    img_height = 224
    img_width = 224
    batch_size = 32

    print("Loading training dataset...")
    train_ds = tf.keras.utils.image_dataset_from_directory(
        train_dir,
        seed=123,
        image_size=(img_height, img_width),
        batch_size=batch_size
    )

    print("Loading validation dataset...")
    val_ds = tf.keras.utils.image_dataset_from_directory(
        valid_dir,
        seed=123,
        image_size=(img_height, img_width),
        batch_size=batch_size
    )

    class_names = train_ds.class_names
    print(f"Found {len(class_names)} classes.")
    
    # Save class names for inference
    os.makedirs('models', exist_ok=True)
    with open('models/disease_classes.json', 'w') as f:
        json.dump(class_names, f)
        
    print("Class names saved to models/disease_classes.json")

    # Prefetch logic
    AUTOTUNE = tf.data.AUTOTUNE
    # Removing cache() to ensure shuffle reads from entire dataset across epochs
    train_ds = train_ds.prefetch(buffer_size=AUTOTUNE)
    val_ds = val_ds.prefetch(buffer_size=AUTOTUNE)

    # Base model MobileNetV2
    print("Building model...")
    base_model = MobileNetV2(input_shape=(img_height, img_width, 3),
                             include_top=False,
                             weights='imagenet')
    base_model.trainable = False  # Freeze base model

    # Data augmentation layer
    data_augmentation = tf.keras.Sequential([
        layers.RandomFlip("horizontal_and_vertical"),
        layers.RandomRotation(0.2),
    ])

    preprocess_input = tf.keras.applications.mobilenet_v2.preprocess_input

    inputs = tf.keras.Input(shape=(img_height, img_width, 3))
    x = data_augmentation(inputs)
    x = preprocess_input(x)
    x = base_model(x, training=False)
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.Dropout(0.2)(x)
    outputs = layers.Dense(len(class_names), activation='softmax')(x)

    model = models.Model(inputs, outputs)

    model.compile(optimizer='adam',
                  loss=tf.keras.losses.SparseCategoricalCrossentropy(from_logits=False),
                  metrics=['accuracy'])

    # Optimized training to balance time and accuracy
    print("Training model (5 epochs, 200 steps per epoch)...")
    history = model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=5,
        steps_per_epoch=200, 
        validation_steps=20
    )

    print("Training finished.")

    # Save the model
    model.save('models/disease_model.keras')
    print("Model saved to models/disease_model.keras")

if __name__ == '__main__':
    main()
