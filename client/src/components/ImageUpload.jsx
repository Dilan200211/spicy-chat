import { useRef } from 'react';

export default function ImageUpload({ onImageSelect, children }) {
    const inputRef = useRef(null);

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Check file type
        if (!file.type.startsWith('image/')) {
            alert('Please select an image file');
            return;
        }

        // Check file size (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
            alert('Image must be less than 10MB');
            return;
        }

        // Convert to base64
        const reader = new FileReader();
        reader.onload = (event) => {
            onImageSelect(event.target.result);
        };
        reader.readAsDataURL(file);

        // Reset input
        e.target.value = '';
    };

    const handleClick = () => {
        inputRef.current?.click();
    };

    return (
        <div onClick={handleClick} className="cursor-pointer">
            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
            />
            {children}
        </div>
    );
}
