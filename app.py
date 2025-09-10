from flask import Flask, render_template, request, jsonify, session
import random, string, time, json, base64
from collections import Counter
import secrets

app = Flask(__name__)
app.secret_key = secrets.token_hex(16)

class Vernam:
    @staticmethod
    def generate_key(length: int) -> str:
        seeds = string.ascii_letters + string.digits + string.punctuation
        return ''.join(random.choice(seeds) for _ in range(length))

    @staticmethod
    def encrypt(plaintext: str, key: str) -> str:
        if len(key) < len(plaintext):
            raise ValueError("Key length must be at least plaintext length")
        return ''.join(chr(ord(p) ^ ord(k)) for p, k in zip(plaintext, key))

    @staticmethod
    def decrypt(ciphertext: str, key: str) -> str:
        if len(key) < len(ciphertext):
            raise ValueError("Key length must be at least ciphertext length")
        return ''.join(chr(ord(c) ^ ord(k)) for c, k in zip(ciphertext, key))

def to_hex_bytes(s: str) -> str:
    return ' '.join(f"{ord(c):02x}" for c in s)

def from_hex_bytes(hex_list):
    try:
        return ''.join(chr(int(h, 16)) for h in hex_list)
    except Exception:
        raise ValueError('Invalid hex data')

def ascii_and_bits(s: str):
    return [(c, ord(c), format(ord(c), '08b')) for c in s]

def randomness_score(data: bytes) -> float:
    if not data:
        return 0.0
    counts = Counter(data)
    total = len(data)
    ideal = total / len(counts)
    var = sum((counts[k] - ideal) ** 2 for k in counts) / len(counts)
    return max(0.0, 100 - var)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/generate_key', methods=['POST'])
def generate_key():
    data = request.get_json()
    length = data.get('length', 0)
    mode = data.get('mode', 'random')
    base_key = data.get('base_key', '')
    
    if mode == 'random':
        key = Vernam.generate_key(length)
    elif mode == 'repeat' and base_key:
        key = (base_key * ((length // len(base_key)) + 1))[:length]
    else:
        key = base_key
    
    return jsonify({'key': key})

@app.route('/api/encrypt', methods=['POST'])
def encrypt():
    try:
        data = request.get_json()
        plaintext = data.get('plaintext', '')
        key = data.get('key', '')
        
        if not plaintext or not key:
            return jsonify({'error': 'Plaintext and key required'}), 400
        
        if len(key) < len(plaintext):
            return jsonify({'error': 'Key must be at least as long as plaintext'}), 400
        
        start_time = time.time()
        ciphertext = Vernam.encrypt(plaintext, key)
        end_time = time.time()
        
        hex_view = to_hex_bytes(ciphertext)
        b64_view = base64.b64encode(ciphertext.encode()).decode()
        
        # Store in session for visualization
        session['last_encrypt'] = {
            'plaintext': plaintext,
            'key': key,
            'ciphertext': ciphertext,
            'time_ms': int((end_time - start_time) * 1000)
        }
        
        return jsonify({
            'ciphertext': ciphertext,
            'hex_view': hex_view,
            'base64_view': b64_view,
            'time_ms': int((end_time - start_time) * 1000)
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/decrypt', methods=['POST'])
def decrypt():
    try:
        data = request.get_json()
        hex_text = data.get('hex_text', '').strip().split()
        key = data.get('key', '')
        
        if not hex_text or not key:
            return jsonify({'error': 'Cipher hex and key required'}), 400
        
        try:
            ciphertext = from_hex_bytes(hex_text)
        except ValueError:
            return jsonify({'error': 'Invalid ciphertext hex'}), 400
        
        if len(key) < len(ciphertext):
            return jsonify({'error': 'Key must be at least as long as ciphertext'}), 400
        
        start_time = time.time()
        plaintext = Vernam.decrypt(ciphertext, key)
        end_time = time.time()
        
        return jsonify({
            'plaintext': plaintext,
            'time_ms': int((end_time - start_time) * 1000)
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/visualize', methods=['POST'])
def visualize():
    try:
        data = request.get_json()
        plaintext = data.get('plaintext', '')
        key = data.get('key', '')
        
        if not plaintext or not key:
            return jsonify({'error': 'Plaintext and key required'}), 400
        
        if len(key) < len(plaintext):
            return jsonify({'error': 'Key must be at least as long as plaintext'}), 400
        
        ciphertext = Vernam.encrypt(plaintext, key)
        
        steps = []
        for i, (p, k, c) in enumerate(zip(plaintext, key, ciphertext)):
            step = {
                'index': i,
                'plain_char': p,
                'plain_ord': ord(p),
                'plain_bin': format(ord(p), '08b'),
                'key_char': k,
                'key_ord': ord(k),
                'key_bin': format(ord(k), '08b'),
                'cipher_char': c,
                'cipher_ord': ord(c),
                'cipher_bin': format(ord(c), '08b'),
                'xor_result': ord(p) ^ ord(k)
            }
            steps.append(step)
        
        return jsonify({'steps': steps})
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/stats', methods=['GET'])
def stats():
    if 'last_encrypt' not in session:
        return jsonify({'error': 'No encryption data available'}), 400
    
    le = session['last_encrypt']
    
    stats_data = {
        'plaintext_length': len(le['plaintext']),
        'key_length': len(le['key']),
        'ciphertext_length': len(le['ciphertext']),
        'encryption_time_ms': le['time_ms'],
        'randomness_score': randomness_score(le['ciphertext'].encode()),
        'byte_distribution': dict(Counter(le['ciphertext'].encode()).most_common(8))
    }
    
    return jsonify(stats_data)

@app.route('/api/battle/start', methods=['POST'])
def start_battle():
    data = request.get_json()
    opponent = data.get('opponent', 'rookie')
    
    # Generate battle challenge based on opponent difficulty
    challenges = {
        'rookie': [
            {'message': 'HELLO', 'key': 'WORLD', 'hint': 'Simple 5-letter greeting'},
            {'message': 'SECRET', 'key': 'CIPHER', 'hint': 'Hidden information'},
        ],
        'veteran': [
            {'message': 'ATTACK AT DAWN', 'key': 'BATTLECRYPTON', 'hint': 'Military operation timing'},
            {'message': 'THE EAGLE FLIES', 'key': 'SPYCODENAME123', 'hint': 'Bird-related code phrase'},
        ],
        'master': [
            {'message': 'QUANTUM CRYPTOGRAPHY BREAKTHROUGH', 'key': 'ADVANCEDENCRYPTIONALGORITHMKEY', 'hint': 'Future of secure communication'},
            {'message': 'NEURAL NETWORK CIPHER ANALYSIS', 'key': 'ARTIFICIALINTELLIGENCEPOWER', 'hint': 'AI meets cryptography'},
        ]
    }
    
    import random
    challenge = random.choice(challenges[opponent])
    
    # Encrypt the challenge message
    ciphertext = Vernam.encrypt(challenge['message'], challenge['key'])
    hex_cipher = to_hex_bytes(ciphertext)
    
    # Store battle data in session
    session['battle'] = {
        'opponent': opponent,
        'message': challenge['message'],
        'key': challenge['key'],
        'ciphertext': ciphertext,
        'hex_cipher': hex_cipher,
        'hint': challenge['hint'],
        'start_time': time.time(),
        'player_score': 0,
        'ai_score': 0
    }
    
    return jsonify({
        'challenge': hex_cipher,
        'hint': challenge['hint'],
        'opponent': opponent
    })

@app.route('/api/battle/answer', methods=['POST'])
def submit_battle_answer():
    if 'battle' not in session:
        return jsonify({'error': 'No active battle'}), 400
    
    data = request.get_json()
    answer = data.get('answer', '').upper().strip()
    
    battle = session['battle']
    correct_answer = battle['message']
    
    time_taken = time.time() - battle['start_time']
    
    if answer == correct_answer:
        # Calculate score based on time and opponent difficulty
        base_score = {'rookie': 50, 'veteran': 150, 'master': 500}[battle['opponent']]
        time_bonus = max(0, 60 - int(time_taken)) * 2  # Bonus for speed
        total_score = base_score + time_bonus
        
        battle['player_score'] += total_score
        
        return jsonify({
            'correct': True,
            'score': total_score,
            'time_taken': int(time_taken),
            'message': f'Correct! +{total_score} points',
            'player_score': battle['player_score']
        })
    else:
        battle['ai_score'] += 100
        return jsonify({
            'correct': False,
            'correct_answer': correct_answer,
            'message': 'Incorrect! AI gets points.',
            'ai_score': battle['ai_score']
        })

if __name__ == '__main__':
    app.run(debug=True)