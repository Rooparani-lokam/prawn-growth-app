# 🦐 AquaFarm Pro - Complete Setup Guide

## 🚀 Project Overview

**AquaFarm Pro** is a comprehensive prawn farm management system built with:
- **Frontend**: HTML5, CSS3, Bootstrap 5, JavaScript ES6+, Chart.js
- **Backend**: Python Flask, Pandas, NumPy, Matplotlib
- **Features**: AI Image Analysis, Species Database, Disease Management, Growth Tracking, Water Quality Monitoring, Feed Management, Training Datasets

## 📋 Prerequisites

- Python 3.8 or higher
- pip (Python package installer)
- Modern web browser (Chrome, Firefox, Safari, Edge)
- VS Code (recommended IDE)

## 🛠️ Installation & Setup Instructions

### Step 1: Extract Project Files
```bash
# Extract the ZIP file to your desired location
# Navigate to the project directory
cd aquafarm-pro
```

### Step 2: Create Virtual Environment
```bash
# Create virtual environment
python -m venv aquafarm_env

# Activate virtual environment
# On Windows:
aquafarm_env\Scripts\activate

# On macOS/Linux:
source aquafarm_env/bin/activate
```

### Step 3: Install Dependencies
```bash
# Install required Python packages
pip install -r requirements.txt

# If requirements.txt is missing, install manually:
pip install Flask==2.3.3
pip install pandas==2.1.1
pip install numpy==1.24.3
pip install matplotlib==3.7.2
pip install seaborn==0.12.2
pip install Pillow==10.0.1
pip install Werkzeug==2.3.7
```

### Step 4: Run the Application
```bash
# Start the Flask development server
python app.py
```

### Step 5: Access the Application
- Open your web browser
- Navigate to: `http://localhost:5000`
- You should see the AquaFarm Pro landing page

## 🎯 How to Run in VS Code

### Method 1: Using VS Code Terminal
1. Open VS Code
2. Open the project folder (`File` > `Open Folder`)
3. Open integrated terminal (`Terminal` > `New Terminal`)
4. Follow steps 2-4 above in the terminal

### Method 2: Using VS Code Python Extension
1. Install Python extension in VS Code
2. Open the project folder
3. Open `app.py` file
4. Click the "Run Python File" button (▷) in the top right
5. Or press `Ctrl+F5` (Windows) / `Cmd+F5` (Mac)

### Method 3: Using VS Code Launch Configuration
1. Go to `Run and Debug` panel (`Ctrl+Shift+D`)
2. Click "create a launch.json file"
3. Select "Python" > "Flask"
4. Modify launch.json if needed:
```json
{
    "version": "0.2.0",
    "configurations": [
        {
            "name": "Python: Flask",
            "type": "python",
            "request": "launch",
            "program": "app.py",
            "env": {
                "FLASK_APP": "app.py",
                "FLASK_ENV": "development"
            },
            "args": [],
            "jinja": true
        }
    ]
}
```
5. Press `F5` to run with debugging

## 📁 Project Structure
```
aquafarm-pro/
│
├── app.py                     # Main Flask application
├── requirements.txt           # Python dependencies
├── README.md                  # This setup guide
│
├── templates/                 # HTML templates
│   ├── base.html             # Base template
│   ├── landing.html          # Landing page
│   ├── home.html             # Dashboard
│   ├── image_analysis.html   # AI image analysis
│   ├── species.html          # Species database
│   ├── diseases.html         # Disease management
│   ├── growth_tracking.html  # Growth tracking
│   ├── water_quality.html    # Water quality monitoring
│   ├── feed_management.html  # Feed management
│   └── training_datasets.html # Training datasets
│
├── static/                   # Static files
│   ├── css/
│   │   └── style.css        # Custom CSS
│   ├── js/
│   │   └── main.js          # Custom JavaScript
│   └── images/
│       ├── backgrounds/     # Background images
│       ├── prawns/         # Prawn sample images
│       └── analysis/       # Analysis visualizations
│
├── data/                    # Training datasets
│   ├── growth_measurements.json    # 150 growth records
│   ├── water_quality.json         # 200 water quality records
│   ├── image_features.json        # 300 image feature records
│   ├── feed_data.json             # 120 feed records
│   └── disease_records.json       # 100 disease records
│
└── models/                  # ML models (future use)
```

## 🌟 Key Features

### 1. **Landing Page**
- Professional hero section with "Get Started" button
- Project description and technology stack
- Feature highlights and sample images

### 2. **Dashboard (Home Page)**
- Real-time farm statistics
- Feature cards for each module
- Quick access to all tools

### 3. **AI Image Analysis**
- Drag & drop image upload
- Simulated AI analysis with visualizations
- Health assessment and species identification
- Growth predictions and recommendations
- Interactive charts (Bar, Radar, Line)

### 4. **Species Database**
- 5 detailed prawn species profiles
- Species comparison tool
- Market information and cultivation tips
- Modal detailed views

### 5. **Disease Management**
- 5 major disease profiles with symptoms
- Prevention protocols and treatments
- Emergency action plans
- Prevention score calculator
- Downloadable protocols

### 6. **Growth Tracking**
- Interactive growth charts
- AI-powered predictions
- Export functionality
- Growth data records table

### 7. **Water Quality Monitor**
- Real-time parameter display
- Trend analysis charts
- Recommendations and action items
- Multi-parameter visualization

### 8. **Feed Management**
- Daily feeding schedules
- Feed calculator with real-time calculations
- Cost analysis and FCR tracking
- Feeding recommendations

### 9. **Training Datasets**
- 5 comprehensive datasets (870+ total records)
- CSV export functionality
- Dataset previews
- Bulk download option
- ML-ready data formats

## 📊 Datasets Information

### Growth Measurements (150 records)
- Features: age_days, weight_g, length_cm, width_cm, species, water_temp, feeding_rate, survival_rate
- Use: Growth prediction, species comparison, optimization

### Water Quality (200 records)
- Features: temperature, ph, dissolved_oxygen, ammonia, nitrite, nitrate, alkalinity, hardness
- Use: Water quality prediction, alert systems, optimization

### Image Features (300 records)
- Features: length_pixels, width_pixels, area_pixels, color_mean_r/g/b, texture_score, species_label
- Use: Computer vision training, species identification, size estimation

### Feed Data (120 records)
- Features: feed_type, quantity_kg, protein_percent, cost_per_kg, feed_conversion_ratio
- Use: Feed optimization, cost analysis, nutrition planning

### Disease Records (100 records)
- Features: disease_name, outbreak_date, mortality_rate, severity_score, treatment_cost
- Use: Disease prediction, outbreak prevention, cost analysis

## 🎨 Design Features

- **Ocean-themed color scheme** with gradients
- **Responsive design** for all devices
- **Bootstrap 5** for consistent UI components
- **Font Awesome icons** for visual appeal
- **Chart.js** for interactive visualizations
- **CSS animations** for smooth interactions
- **Professional card layouts** with hover effects

## 🔧 Customization

### Adding New Species
Edit the `SPECIES_DATA` dictionary in `app.py`:
```python
SPECIES_DATA['new_species'] = {
    'name': 'New Species Name',
    'scientific_name': 'Scientific Name',
    'description': 'Description...',
    'max_size': '15-20cm',
    'market_price': '$10-15/kg',
    'growth_rate': '0.5-1.0g/day',
    'image': 'new_species.jpg'
}
```

### Adding New Diseases
Edit the `DISEASE_DATA` dictionary in `app.py`:
```python
DISEASE_DATA['new_disease'] = {
    'name': 'Disease Name',
    'type': 'Viral/Bacterial/Fungal',
    'severity': 'Low/Medium/High/Critical',
    'mortality_rate': '10-30%',
    'symptoms': ['Symptom 1', 'Symptom 2'],
    'prevention': ['Prevention 1', 'Prevention 2'],
    'treatment': ['Treatment 1', 'Treatment 2']
}
```

### Modifying Colors
Edit CSS variables in `static/css/style.css`:
```css
:root {
    --primary-blue: #007bff;
    --ocean-deep: #0c4a60;
    /* Add your custom colors */
}
```

## 🐛 Troubleshooting

### Common Issues:

1. **Port 5000 already in use**
   - Change port in `app.py`: `app.run(debug=True, port=5001)`
   - Or kill the process using port 5000

2. **Module not found errors**
   - Ensure virtual environment is activated
   - Reinstall requirements: `pip install -r requirements.txt`

3. **Templates not found**
   - Verify folder structure matches the guide
   - Check file paths in `app.py`

4. **Static files not loading**
   - Check `static/` folder exists
   - Verify CSS/JS file paths

5. **Database/JSON file errors**
   - Ensure `data/` folder exists with JSON files
   - Re-run the project to regenerate data files

## 📞 Support

If you encounter any issues:
1. Check the console for error messages
2. Verify all files are in correct locations
3. Ensure Python and all dependencies are properly installed
4. Check that port 5000 is available

## 🚀 Production Deployment

For production deployment:
1. Set `debug=False` in `app.py`
2. Use a production WSGI server (Gunicorn, uWSGI)
3. Set up proper database (PostgreSQL, MySQL)
4. Configure environment variables for sensitive data
5. Set up SSL certificates
6. Use a reverse proxy (Nginx, Apache)

## 📈 Future Enhancements

- Real IoT sensor integration
- Advanced machine learning models
- Mobile app development
- Cloud deployment
- Multi-farm management
- Advanced analytics dashboard
- Export to multiple formats (Excel, PDF)
- Email notifications and alerts
- User authentication and roles

---

**🌊 Enjoy using AquaFarm Pro for your prawn farming success! 🦐**
"# prawn-growth-app" 
