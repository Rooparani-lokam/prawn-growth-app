from flask import Flask, render_template, request, jsonify, send_file
import json
import os
import random
from datetime import datetime
import base64
from io import BytesIO
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import seaborn as sns
import pandas as pd
import numpy as np

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-here'
app.config['UPLOAD_FOLDER'] = 'static/uploads'

# Ensure upload directory exists
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

# Load training datasets
def load_datasets():
    datasets = {}
    try:
        with open('data/growth_measurements.json', 'r') as f:
            datasets['growth'] = json.load(f)
        with open('data/water_quality.json', 'r') as f:
            datasets['water'] = json.load(f)
        with open('data/image_features.json', 'r') as f:
            datasets['images'] = json.load(f)
        with open('data/feed_data.json', 'r') as f:
            datasets['feed'] = json.load(f)
        with open('data/disease_records.json', 'r') as f:
            datasets['diseases'] = json.load(f)
    except FileNotFoundError as e:
        print(f"Warning: Could not load dataset: {e}")
        datasets = {'growth': [], 'water': [], 'images': [], 'feed': [], 'diseases': []}
    return datasets

# Load data on startup
DATASETS = load_datasets()

# Species and disease data
SPECIES_DATA = {
    'macrobrachium_rosenbergii': {
        'name': 'Giant Freshwater Prawn',
        'scientific_name': 'Macrobrachium rosenbergii',
        'description': 'The giant freshwater prawn is the king of freshwater aquaculture. Native to the Indo-Pacific region, these magnificent crustaceans can reach impressive sizes of up to 32cm and are highly prized for their sweet, succulent meat and distinctive blue claws in males.',
        'max_size': '25-32cm',
        'market_price': '$12-18/kg',
        'growth_rate': '0.5-1.2g/day',
        'image': 'macrobrachium_rosenbergii.jpg'
    },
    'penaeus_vannamei': {
        'name': 'Pacific White Shrimp',
        'scientific_name': 'Penaeus vannamei',
        'description': 'The Pacific White Shrimp is the worlds most cultured marine shrimp species. Originally from the Pacific coast of Central and South America, this hardy species adapts well to various farming conditions.',
        'max_size': '15-20cm',
        'market_price': '$8-12/kg',
        'growth_rate': '0.8-1.5g/day',
        'image': 'penaeus_vannamei.jpg'
    },
    'macrobrachium_malcolmsonii': {
        'name': 'Indian River Prawn',
        'scientific_name': 'Macrobrachium malcolmsonii',
        'description': 'The Indian River Prawn is native to the Indian subcontinent. Known for its hardiness and adaptability to local conditions, this species is gaining popularity in sustainable aquaculture.',
        'max_size': '18-22cm',
        'market_price': '$10-14/kg',
        'growth_rate': '0.4-0.8g/day',
        'image': 'macrobrachium_malcolmsonii.jpg'
    },
    'penaeus_monodon': {
        'name': 'Giant Tiger Prawn',
        'scientific_name': 'Penaeus monodon',
        'description': 'The Giant Tiger Prawn is one of the largest and most valuable marine shrimp species. Known for its distinctive dark bands and excellent meat quality.',
        'max_size': '25-30cm',
        'market_price': '$15-22/kg',
        'growth_rate': '0.6-1.0g/day',
        'image': 'penaeus_monodon.jpg'
    },
    'macrobrachium_nipponense': {
        'name': 'Oriental River Prawn',
        'scientific_name': 'Macrobrachium nipponense',
        'description': 'The Oriental River Prawn is a smaller freshwater species popular in Asian aquaculture. Compensates with faster reproduction and easier cultivation.',
        'max_size': '8-12cm',
        'market_price': '$6-10/kg',
        'growth_rate': '0.2-0.5g/day',
        'image': 'macrobrachium_nipponense.jpg'
    }
}

DISEASE_DATA = {
    'wssv': {
        'name': 'White Spot Syndrome Virus (WSSV)',
        'type': 'Viral',
        'severity': 'Critical',
        'mortality_rate': '90-100%',
        'symptoms': ['White spots on exoskeleton', 'Loose cuticle', 'Lethargy', 'Reduced feeding'],
        'prevention': ['Screen incoming stock', 'Maintain biosecurity', 'Avoid stress factors'],
        'treatment': ['No effective treatment', 'Remove infected animals', 'Disinfect equipment']
    },
    'vibriosis': {
        'name': 'Vibriosis',
        'type': 'Bacterial',
        'severity': 'High', 
        'mortality_rate': '30-80%',
        'symptoms': ['Shell necrosis', 'Black spots on gills', 'Erratic swimming', 'Loss of appendages'],
        'prevention': ['Maintain water quality', 'Avoid overcrowding', 'Use probiotics'],
        'treatment': ['Antibiotic treatment', 'Improve circulation', 'Reduce feeding']
    },
    'black_gill': {
        'name': 'Black Gill Disease',
        'type': 'Fungal/Bacterial',
        'severity': 'Medium',
        'mortality_rate': '20-50%',
        'symptoms': ['Black gill filaments', 'Difficulty breathing', 'Reduced activity'],
        'prevention': ['High dissolved oxygen', 'Water quality monitoring', 'Control stocking'],
        'treatment': ['Increase water exchange', 'Improve aeration', 'Apply lime']
    },
    'ems': {
        'name': 'Early Mortality Syndrome (EMS)',
        'type': 'Bacterial',
        'severity': 'Critical',
        'mortality_rate': '70-100%',
        'symptoms': ['Empty stomach', 'Atrophied hepatopancreas', 'Soft shell', 'White feces'],
        'prevention': ['Use SPF postlarvae', 'Strict biosecurity', 'Monitor water quality'],
        'treatment': ['No specific treatment', 'Supportive care', 'Improve water quality']
    },
    'imnv': {
        'name': 'Infectious Myonecrosis Virus (IMNV)',
        'type': 'Viral',
        'severity': 'High',
        'mortality_rate': '40-70%',
        'symptoms': ['White muscle necrosis', 'Moribund behavior', 'Reduced feeding'],
        'prevention': ['Use IMNV-free stock', 'Quarantine protocols', 'Optimal conditions'],
        'treatment': ['No antiviral treatment', 'Supportive care', 'Remove moribund animals']
    }
}

@app.route('/')
def landing():
    return render_template('landing.html')

@app.route('/home')
def home():
    # Calculate current farm statistics
    growth_data = DATASETS['growth']
    water_data = DATASETS['water']

    if growth_data:
        total_prawns = len(growth_data)
        avg_weight = sum(float(p['weight_g']) for p in growth_data) / len(growth_data)
        survival_rate = sum(int(p['survival_rate']) for p in growth_data) / len(growth_data)
    else:
        total_prawns, avg_weight, survival_rate = 1247, 28.5, 85

    stats = {
        'total_prawns': total_prawns,
        'avg_weight': round(avg_weight, 1),
        'survival_rate': round(survival_rate, 1),
        'days_to_market': 45,
        'projected_harvest': round(total_prawns * avg_weight / 1000, 1),
        'projected_revenue': round((total_prawns * avg_weight / 1000) * 18, 0)
    }

    return render_template('home.html', stats=stats)

@app.route('/image-analysis')
def image_analysis():
    return render_template('image_analysis.html')

@app.route('/analyze-image', methods=['POST'])
def analyze_image():
    """Simulate AI image analysis with visualizations"""
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'})

    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No file selected'})

    # Simulate analysis results
    analysis_results = {
        'measurements': {
            'total_length': round(random.uniform(10, 25), 1),
            'carapace_length': round(random.uniform(4, 10), 1),
            'body_weight': round(random.uniform(15, 45), 1),
            'body_width': round(random.uniform(2, 8), 1)
        },
        'health_assessment': {
            'overall_health': random.choice(['Excellent', 'Good', 'Fair']),
            'activity_level': random.choice(['High', 'Medium', 'Low']),
            'shell_condition': random.choice(['Intact', 'Minor damage', 'Good']),
            'coloration': random.choice(['Normal', 'Slightly pale', 'Good']),
            'health_score': round(random.uniform(75, 95), 1)
        },
        'species_identification': {
            'species': random.choice(list(SPECIES_DATA.keys())),
            'confidence': round(random.uniform(85, 98), 1),
            'alternative_species': random.choice(list(SPECIES_DATA.keys()))
        },
        'growth_stage': random.choice(['Juvenile', 'Sub-Adult', 'Adult']),
        'recommendations': [
            'Prawn shows excellent health indicators',
            'Size indicates good growth rate for age', 
            'Continue current feeding regimen',
            'Monitor for molting signs in next 5-7 days',
            'Water quality parameters are optimal'
        ]
    }

    # Generate visualization charts
    chart_data = generate_analysis_charts(analysis_results)
    analysis_results['chart_data'] = chart_data

    return jsonify(analysis_results)

def generate_analysis_charts(results):
    """Generate chart data for analysis visualizations"""

    # Size comparison chart data
    measurements = results['measurements']
    size_comparison = {
        'labels': ['Total Length', 'Carapace Length', 'Body Width'],
        'current_values': [measurements['total_length'], measurements['carapace_length'], measurements['body_width']],
        'average_values': [18.5, 7.2, 4.8],  # Industry averages
        'optimal_values': [22.0, 8.5, 5.5]   # Optimal ranges
    }

    # Health indicators radar chart
    health_indicators = {
        'labels': ['Activity', 'Shell Condition', 'Coloration', 'Size', 'Overall Health'],
        'values': [
            85 if results['health_assessment']['activity_level'] == 'High' else 65,
            90 if results['health_assessment']['shell_condition'] == 'Intact' else 70,
            88 if results['health_assessment']['coloration'] == 'Normal' else 75,
            80, 
            results['health_assessment']['health_score']
        ]
    }

    # Growth prediction data
    current_weight = measurements['body_weight']
    growth_prediction = {
        'weeks': list(range(1, 13)),
        'predicted_weight': [current_weight + (i * random.uniform(1.5, 2.5)) for i in range(12)],
        'optimal_weight': [current_weight + (i * 2.8) for i in range(12)]
    }

    return {
        'size_comparison': size_comparison,
        'health_indicators': health_indicators,
        'growth_prediction': growth_prediction
    }

@app.route('/species')
def species():
    return render_template('species.html', species_data=SPECIES_DATA)

@app.route('/diseases')
def diseases():
    return render_template('diseases.html', disease_data=DISEASE_DATA)

@app.route('/growth-tracking')
def growth_tracking():
    growth_data = DATASETS['growth'][:50]  # Last 50 records for performance

    # Process data for charts
    chart_data = {
        'weeks': list(range(1, 13)),
        'actual_weight': [round(random.uniform(5 + i*2, 8 + i*2.5), 1) for i in range(12)],
        'predicted_weight': [round(random.uniform(6 + i*2.2, 9 + i*2.8), 1) for i in range(12)]
    }

    return render_template('growth_tracking.html', chart_data=chart_data, growth_data=growth_data)

@app.route('/water-quality')
def water_quality():
    water_data = DATASETS['water'][-7:]  # Last 7 days

    # Current parameters
    current_params = {
        'temperature': 28.5,
        'ph': 7.8,
        'dissolved_oxygen': 6.2,
        'ammonia': 0.15,
        'nitrite': 0.05,
        'nitrate': 15.2
    }

    # Trend data for charts
    trend_data = {
        'dates': ['Sep 12', 'Sep 13', 'Sep 14', 'Sep 15', 'Sep 16', 'Sep 17', 'Sep 18'],
        'temperature': [28.2, 28.5, 28.1, 27.9, 28.3, 28.7, 28.4],
        'ph': [7.6, 7.8, 7.7, 7.9, 7.8, 7.6, 7.7],
        'oxygen': [6.0, 6.2, 5.8, 6.1, 6.3, 6.0, 6.2]
    }

    return render_template('water_quality.html', current_params=current_params, trend_data=trend_data)

@app.route('/feed-management')
def feed_management():
    feed_data = DATASETS['feed']

    # Calculate feed statistics
    if feed_data:
        total_feed_used = sum(float(f['quantity_kg']) for f in feed_data)
        avg_fcr = sum(float(f['feed_conversion_ratio']) for f in feed_data) / len(feed_data)
        total_cost = sum(float(f['quantity_kg']) * float(f['cost_per_kg']) for f in feed_data)
    else:
        total_feed_used, avg_fcr, total_cost = 1250.5, 1.8, 1875.75

    feed_stats = {
        'total_feed_used': round(total_feed_used, 1),
        'avg_fcr': round(avg_fcr, 2),
        'total_cost': round(total_cost, 2),
        'daily_feed': round(total_feed_used / 30, 1) if feed_data else 41.7
    }

    # Feed schedule
    feed_schedule = [
        {'time': '06:00', 'feed_type': 'High Protein Pellets', 'amount': '2-3g'},
        {'time': '10:00', 'feed_type': 'Growth Formula', 'amount': '2-3g'},
        {'time': '14:00', 'feed_type': 'Maintenance Feed', 'amount': '1-2g'},
        {'time': '18:00', 'feed_type': 'Evening Supplement', 'amount': '2-3g'},
        {'time': '22:00', 'feed_type': 'Night Feed', 'amount': '1-2g'}
    ]

    return render_template('feed_management.html', feed_stats=feed_stats, feed_schedule=feed_schedule)

@app.route('/training-datasets')
def training_datasets():
    dataset_info = {
        'growth': {'records': len(DATASETS['growth']), 'features': 9},
        'water': {'records': len(DATASETS['water']), 'features': 13},
        'images': {'records': len(DATASETS['images']), 'features': 16},
        'feed': {'records': len(DATASETS['feed']), 'features': 12},
        'diseases': {'records': len(DATASETS['diseases']), 'features': 13}
    }
    return render_template('training_datasets.html', dataset_info=dataset_info)

@app.route('/download-dataset/<dataset_type>')
def download_dataset(dataset_type):
    """Download dataset as CSV"""
    if dataset_type not in DATASETS:
        return "Dataset not found", 404

    data = DATASETS[dataset_type]
    if not data:
        return "No data available", 404

    # Convert to CSV
    df = pd.DataFrame(data)
    csv_buffer = BytesIO()
    csv_string = df.to_csv(index=False)
    csv_buffer.write(csv_string.encode())
    csv_buffer.seek(0)

    return send_file(
        csv_buffer,
        as_attachment=True,
        download_name=f'{dataset_type}_dataset.csv',
        mimetype='text/csv'
    )

@app.route('/api/farm-stats')
def api_farm_stats():
    """API endpoint for real-time farm statistics"""
    return jsonify({
        'total_prawns': len(DATASETS['growth']) if DATASETS['growth'] else 1247,
        'survival_rate': 85.3,
        'avg_weight': 28.5,
        'water_temp': 28.4,
        'ph_level': 7.7,
        'dissolved_oxygen': 6.2,
        'last_updated': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    })

@app.route('/calculate-feed', methods=['POST'])
def calculate_feed():
    """Calculate feed requirements"""
    data = request.json

    prawn_count = int(data.get('prawn_count', 1000))
    avg_weight = float(data.get('avg_weight', 25))
    feeding_rate = float(data.get('feeding_rate', 5))

    total_biomass = (prawn_count * avg_weight) / 1000  # kg
    daily_feed = total_biomass * (feeding_rate / 100)

    return jsonify({
        'daily_feed_kg': round(daily_feed, 2),
        'weekly_feed_kg': round(daily_feed * 7, 2),
        'monthly_feed_kg': round(daily_feed * 30, 2),
        'estimated_cost_daily': round(daily_feed * 1.25, 2),  # Assuming $1.25/kg
        'estimated_cost_monthly': round(daily_feed * 30 * 1.25, 2)
    })

if __name__ == '__main__':
    print("🚀 Starting AquaFarm Pro Flask Application...")
    print("📊 Datasets loaded:")
    for key, value in DATASETS.items():
        print(f"   - {key.title()}: {len(value)} records")
    print("\n🌐 Application running at: http://localhost:5000")
    print("\n📱 Access points:")
    print("   - Landing Page: http://localhost:5000")
    print("   - Main Dashboard: http://localhost:5000/home")
    print("   - API Endpoints: http://localhost:5000/api/farm-stats")

    app.run(debug=True, host='0.0.0.0', port=5000)
