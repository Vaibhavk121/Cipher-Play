import tkinter as tk
from tkinter import ttk, filedialog, messagebox, scrolledtext
import random, string, time, json, base64
from collections import Counter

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

class VernamApp:
    def __init__(self, root):
        self.root = root
        self.root.title('Vernam Cipher Workshop - Pro')
        self.root.geometry('1000x700')
        self.root.minsize(900, 600)
        self.theme = 'light'
        self.walk_index = 0
        self.walk_steps = []

        self._build_ui()

    def _build_ui(self):
        # Top toolbar
        toolbar = tk.Frame(self.root)
        toolbar.pack(fill='x', pady=4)

        tk.Label(toolbar, text='Vernam Cipher Workshop', font=('Segoe UI', 14, 'bold')).pack(side='left', padx=8)
        ttk.Separator(toolbar, orient='vertical').pack(side='left', fill='y', padx=6)

        tk.Button(toolbar, text='Save Session', command=self.save_session).pack(side='right', padx=6)
        tk.Button(toolbar, text='Load Session', command=self.load_session).pack(side='right', padx=6)
        tk.Button(toolbar, text='Toggle Theme', command=self.toggle_theme).pack(side='right', padx=6)

        self.nb = ttk.Notebook(self.root)
        self.nb.pack(fill='both', expand=True, padx=8, pady=8)
        self.tab_encrypt = tk.Frame(self.nb)
        self.tab_decrypt = tk.Frame(self.nb)
        self.tab_visual = tk.Frame(self.nb)
        self.tab_stats = tk.Frame(self.nb)
        self.nb.add(self.tab_encrypt, text='Encrypt')
        self.nb.add(self.tab_decrypt, text='Decrypt')
        self.nb.add(self.tab_visual, text='Visualize')
        self.nb.add(self.tab_stats, text='Stats')
        self._build_encrypt_tab()
        self._build_decrypt_tab()
        self._build_visual_tab()
        self._build_stats_tab()

    def _build_encrypt_tab(self):
        frame = self.tab_encrypt
        left = tk.Frame(frame)
        right = tk.Frame(frame)
        left.pack(side='left', fill='y', padx=8, pady=8)
        right.pack(side='left', fill='both', expand=True, padx=8, pady=8)
        tk.Label(left, text='Plaintext:', font=('Segoe UI', 11)).pack(anchor='w')
        self.plain_entry = scrolledtext.ScrolledText(left, width=40, height=8, font=('Courier', 11))
        self.plain_entry.pack(pady=6)
        tk.Label(left, text='Key Mode:', font=('Segoe UI', 11)).pack(anchor='w', pady=(6,0))
        self.key_mode = tk.StringVar(value='manual')
        modes = [('Manual','manual'), ('Random','random'), ('Repeating','repeat')]
        for t, v in modes:
            tk.Radiobutton(left, text=t, variable=self.key_mode, value=v).pack(anchor='w')
        tk.Label(left, text='Key (if manual or repeat):', font=('Segoe UI', 11)).pack(anchor='w', pady=(6,0))
        self.key_entry_enc = tk.Entry(left, width=40, font=('Courier', 11))
        self.key_entry_enc.pack(pady=6)
        btn_frame = tk.Frame(left)
        btn_frame.pack(pady=8)
        tk.Button(btn_frame, text='Generate Key', command=self.generate_key_from_plain).grid(row=0, column=0, padx=6)
        tk.Button(btn_frame, text='Encrypt', bg='#4CAF50', fg='white', command=self.do_encrypt).grid(row=0, column=1, padx=6)
        tk.Button(btn_frame, text='Copy Cipher', command=lambda: self.copy_to_clipboard(self.cipher_text.get('1.0', 'end').strip())).grid(row=0, column=2, padx=6)
        tk.Label(right, text='Ciphertext (Hex view):', font=('Segoe UI', 11)).pack(anchor='w')
        self.cipher_text = scrolledtext.ScrolledText(right, font=('Courier', 11), height=10)
        self.cipher_text.pack(fill='both', expand=True, pady=6)
        tk.Label(right, text='Ciphertext (Base64):', font=('Segoe UI', 11)).pack(anchor='w')
        self.cipher_b64 = tk.Entry(right, font=('Courier', 11))
        self.cipher_b64.pack(fill='x', pady=6)
        
    def _build_decrypt_tab(self):
        frame = self.tab_decrypt
        left = tk.Frame(frame)
        right = tk.Frame(frame)
        left.pack(side='left', fill='y', padx=8, pady=8)
        right.pack(side='left', fill='both', expand=True, padx=8, pady=8)
        tk.Label(left, text='Ciphertext (Hex spaced):', font=('Segoe UI', 11)).pack(anchor='w')
        self.cipher_hex_entry = scrolledtext.ScrolledText(left, width=40, height=8, font=('Courier', 11))
        self.cipher_hex_entry.pack(pady=6)
        tk.Label(left, text='Key:', font=('Segoe UI', 11)).pack(anchor='w')
        self.key_entry_dec = tk.Entry(left, width=40, font=('Courier', 11))
        self.key_entry_dec.pack(pady=6)
        btn_frame = tk.Frame(left)
        btn_frame.pack(pady=8)
        tk.Button(btn_frame, text='Load Cipher File', command=self.load_cipher_file).grid(row=0, column=0, padx=6)
        tk.Button(btn_frame, text='Decrypt', bg='#2196F3', fg='white', command=self.do_decrypt).grid(row=0, column=1, padx=6)
        tk.Button(btn_frame, text='Copy Plain', command=lambda: self.copy_to_clipboard(self.dec_output.get('1.0','end').strip())).grid(row=0, column=2, padx=6)
        tk.Label(right, text='Decrypted Plaintext:', font=('Segoe UI', 11)).pack(anchor='w')
        self.dec_output = scrolledtext.ScrolledText(right, font=('Courier', 11), height=18)
        self.dec_output.pack(fill='both', expand=True, pady=6)

    def _build_visual_tab(self):
        frame = self.tab_visual
        top = tk.Frame(frame)
        mid = tk.Frame(frame)
        bottom = tk.Frame(frame)
        top.pack(fill='x', pady=6)
        mid.pack(fill='both', expand=True, pady=6)
        bottom.pack(fill='x', pady=6)
        tk.Label(top, text='Walkthrough controls:', font=('Segoe UI', 11)).pack(side='left', padx=6)
        tk.Button(top, text='Build Steps From Current', command=self.build_walk_steps).pack(side='left', padx=6)
        tk.Button(top, text='Prev', command=lambda: self.walk_step(-1)).pack(side='left', padx=6)
        tk.Button(top, text='Next', command=lambda: self.walk_step(1)).pack(side='left', padx=6)
        tk.Button(top, text='Show All Bits', command=self.show_bitwise_all).pack(side='left', padx=6)
        self.plain_bits = scrolledtext.ScrolledText(mid, width=30, font=('Courier', 10))
        self.key_bits = scrolledtext.ScrolledText(mid, width=30, font=('Courier', 10))
        self.cipher_bits = scrolledtext.ScrolledText(mid, width=30, font=('Courier', 10))
        self.plain_bits.pack(side='left', fill='both', expand=True, padx=4)
        self.key_bits.pack(side='left', fill='both', expand=True, padx=4)
        self.cipher_bits.pack(side='left', fill='both', expand=True, padx=4)
        tk.Label(bottom, text='Step Info:', font=('Segoe UI', 11)).pack(anchor='w')
        self.step_info = tk.Text(bottom, height=4, font=('Segoe UI', 10))
        self.step_info.pack(fill='x', padx=4, pady=4)
        
    def _build_stats_tab(self):
        frame = self.tab_stats
        tk.Label(frame, text='Statistics & Diagnostics', font=('Segoe UI', 12, 'bold')).pack(anchor='w', padx=8, pady=6)
        self.stats_box = scrolledtext.ScrolledText(frame, height=20, font=('Courier', 11))
        self.stats_box.pack(fill='both', expand=True, padx=8, pady=8)
        tk.Button(frame, text='Refresh Stats', command=self.refresh_stats).pack(pady=6)

    def generate_key_from_plain(self):
        mode = self.key_mode.get()
        plain = self.plain_entry.get('1.0','end').rstrip('\n')
        if not plain:
            messagebox.showwarning('Warning', 'Enter plaintext first')
            return
        if mode == 'random':
            key = Vernam.generate_key(len(plain))
        elif mode == 'repeat':
            base = self.key_entry_enc.get()
            if not base:
                messagebox.showwarning('Warning', 'Enter base key to repeat')
                return
            key = (base * ((len(plain) // len(base)) + 1))[:len(plain)]
        else:  # manual: do nothing
            key = self.key_entry_enc.get()
        self.key_entry_enc.delete(0, 'end')
        self.key_entry_enc.insert(0, key)

    def do_encrypt(self):
        plain = self.plain_entry.get('1.0', 'end').rstrip('\n')
        key = self.key_entry_enc.get()
        if not plain or not key:
            messagebox.showwarning('Warning', 'Plaintext and key required')
            return
        if len(key) < len(plain):
            messagebox.showerror('Error', 'Key must be at least as long as plaintext')
            return
        t0 = time.time()
        cipher = Vernam.encrypt(plain, key)
        t1 = time.time()
        hex_view = to_hex_bytes(cipher)
        self.cipher_text.delete('1.0','end')
        self.cipher_text.insert('1.0', hex_view)
        self.cipher_b64.delete(0,'end')
        self.cipher_b64.insert(0, base64.b64encode(cipher.encode()).decode())
        self.last_encrypt = {'plain': plain, 'key': key, 'cipher': cipher, 'time_ms': int((t1-t0)*1000)}
        messagebox.showinfo('Done', f'Encrypted in {self.last_encrypt["time_ms"]} ms')

    def do_decrypt(self):
        hex_text = self.cipher_hex_entry.get('1.0','end').strip().split()
        key = self.key_entry_dec.get()
        if not hex_text or not key:
            messagebox.showwarning('Warning', 'Cipher hex and key required')
            return
        try:
            cipher = from_hex_bytes(hex_text)
        except ValueError:
            messagebox.showerror('Error', 'Invalid ciphertext hex')
            return
        if len(key) < len(cipher):
            messagebox.showerror('Error', 'Key must be at least as long as ciphertext')
            return
        t0 = time.time()
        plain = Vernam.decrypt(cipher, key)
        t1 = time.time()
        self.dec_output.delete('1.0','end')
        self.dec_output.insert('1.0', plain)
        messagebox.showinfo('Done', f'Decrypted in {int((t1-t0)*1000)} ms')

    def load_cipher_file(self):
        path = filedialog.askopenfilename(filetypes=[('Text', '*.txt'), ('All', '*.*')])
        if not path:
            return
        with open(path, 'r', encoding='utf-8') as f:
            data = f.read()
        # put into hex field or raw detect
        words = data.strip().split()
        if all(len(w) == 2 and all(ch in string.hexdigits for ch in w) for w in words):
            self.cipher_hex_entry.delete('1.0','end')
            self.cipher_hex_entry.insert('1.0', data)
        else:
            # maybe base64 or raw
            try:
                decoded = base64.b64decode(data).decode()
                self.cipher_hex_entry.delete('1.0','end')
                self.cipher_hex_entry.insert('1.0', ' '.join(f"{ord(c):02x}" for c in decoded))
            except Exception:
                # place raw bytes as hex
                self.cipher_hex_entry.delete('1.0','end')
                self.cipher_hex_entry.insert('1.0', ' '.join(f"{ord(c):02x}" for c in data))

    def build_walk_steps(self):
       
        if hasattr(self, 'last_encrypt'):
            plain = self.last_encrypt['plain']
            key = self.last_encrypt['key']
            cipher = self.last_encrypt['cipher']
        else:
            plain = self.plain_entry.get('1.0','end').rstrip('\n')
            key = self.key_entry_enc.get()
            try:
                cipher = Vernam.encrypt(plain, key)
            except Exception as e:
                messagebox.showerror('Error', str(e))
                return
        if len(key) < len(plain):
            messagebox.showerror('Error', 'Key shorter than plaintext')
            return
        self.walk_steps = []
        for i, (p, k, c) in enumerate(zip(plain, key, cipher)):
            step = {
                'index': i,
                'plain': p,
                'plain_ord': ord(p),
                'plain_bin': format(ord(p),'08b'),
                'key': k,
                'key_ord': ord(k),
                'key_bin': format(ord(k),'08b'),
                'cipher': c,
                'cipher_ord': ord(c),
                'cipher_bin': format(ord(c),'08b')
            }
            self.walk_steps.append(step)
        self.walk_index = 0
        self.walk_step(0)  # show first

    def walk_step(self, delta):
        if not self.walk_steps:
            messagebox.showwarning('Warning', 'No walk steps built')
            return
        self.walk_index = max(0, min(len(self.walk_steps)-1, self.walk_index + delta))
        step = self.walk_steps[self.walk_index]
        # Update three panes
        self.plain_bits.delete('1.0','end')
        self.plain_bits.insert('1.0', f"Index: {step['index']}\nChar: {step['plain']}\nOrd: {step['plain_ord']}\nBits: {step['plain_bin']}")
        self.key_bits.delete('1.0','end')
        self.key_bits.insert('1.0', f"Char: {step['key']}\nOrd: {step['key_ord']}\nBits: {step['key_bin']}")
        self.cipher_bits.delete('1.0','end')
        self.cipher_bits.insert('1.0', f"Char: {step['cipher']}\nOrd: {step['cipher_ord']}\nBits: {step['cipher_bin']}")
        self.step_info.delete('1.0','end')
        explanation = (f"Step {step['index']+1}/{len(self.walk_steps)}:\n"
                       f"Plain (ord,bits): {step['plain_ord']}, {step['plain_bin']}\n"
                       f"Key   (ord,bits): {step['key_ord']}, {step['key_bin']}\n"
                       f"XOR -> Cipher (ord,bits): {step['cipher_ord']}, {step['cipher_bin']}")
        self.step_info.insert('1.0', explanation)

    def show_bitwise_all(self):
        if hasattr(self, 'last_encrypt'):
            plain = self.last_encrypt['plain']
            key = self.last_encrypt['key']
            cipher = self.last_encrypt['cipher']
        else:
            plain = self.plain_entry.get('1.0','end').rstrip('\n')
            key = self.key_entry_enc.get()
            try:
                cipher = Vernam.encrypt(plain, key)
            except Exception as e:
                messagebox.showerror('Error', str(e))
                return
        self.plain_bits.delete('1.0','end')
        self.key_bits.delete('1.0','end')
        self.cipher_bits.delete('1.0','end')
        for p, k, c in zip(plain, key, cipher):
            self.plain_bits.insert('end', f"{p} : {ord(p):3d} : {format(ord(p),'08b')}\n")
            self.key_bits.insert('end', f"{k} : {ord(k):3d} : {format(ord(k),'08b')}\n")
            self.cipher_bits.insert('end', f"{c} : {ord(c):3d} : {format(ord(c),'08b')}\n")

    def refresh_stats(self):
        s = []
        if hasattr(self, 'last_encrypt'):
            le = self.last_encrypt
            s.append(f"Plaintext length: {len(le['plain'])}")
            s.append(f"Key length: {len(le['key'])}")
            s.append(f"Ciphertext length: {len(le['cipher'])}")
            s.append(f"Encryption time (ms): {le['time_ms']}")
     
            score = randomness_score(le['cipher'].encode())
            s.append(f"Cipher randomness (score): {score:.2f}")
            dist = Counter(le['cipher'].encode())
            s.append('Byte distribution (top 8):')
            for byte, cnt in dist.most_common(8):
                s.append(f"  {byte}: {cnt}")
        else:
            s.append('No encryption done yet.')
        self.stats_box.delete('1.0','end')
        self.stats_box.insert('1.0', '\n'.join(s))

    def copy_to_clipboard(self, text):
        if not text:
            messagebox.showwarning('Warning', 'Nothing to copy')
            return
        self.root.clipboard_clear()
        self.root.clipboard_append(text)
        messagebox.showinfo('Copied', 'Copied to clipboard')

    def save_session(self):
        session = {
            'plain': self.plain_entry.get('1.0','end').rstrip('\n'),
            'key_enc': self.key_entry_enc.get(),
            'cipher_hex': self.cipher_text.get('1.0','end').strip(),
            'cipher_b64': self.cipher_b64.get(),
            'dec_plain': self.dec_output.get('1.0','end').strip(),
            'key_dec': self.key_entry_dec.get()
        }
        path = filedialog.asksaveasfilename(defaultextension='.json', filetypes=[('JSON','*.json')])
        if not path:
            return
        with open(path, 'w', encoding='utf-8') as f:
            json.dump(session, f, indent=2)
        messagebox.showinfo('Saved', f'Session saved to {path}')

    def load_session(self):
        path = filedialog.askopenfilename(filetypes=[('JSON','*.json')])
        if not path:
            return
        with open(path, 'r', encoding='utf-8') as f:
            session = json.load(f)
        self.plain_entry.delete('1.0','end')
        self.plain_entry.insert('1.0', session.get('plain',''))
        self.key_entry_enc.delete(0,'end')
        self.key_entry_enc.insert(0, session.get('key_enc',''))
        self.cipher_text.delete('1.0','end')
        self.cipher_text.insert('1.0', session.get('cipher_hex',''))
        self.cipher_b64.delete(0,'end')
        self.cipher_b64.insert(0, session.get('cipher_b64',''))
        self.dec_output.delete('1.0','end')
        self.dec_output.insert('1.0', session.get('dec_plain',''))
        self.key_entry_dec.delete(0,'end')
        self.key_entry_dec.insert(0, session.get('key_dec',''))
        messagebox.showinfo('Loaded', f'Session loaded from {path}')

    def save_output(self):
        data = self.cipher_text.get('1.0','end').strip()
        if not data:
            messagebox.showwarning('Warning', 'No output to save')
            return
        path = filedialog.asksaveasfilename(defaultextension='.txt', filetypes=[('Text','*.txt')])
        if not path:
            return
        with open(path, 'w', encoding='utf-8') as f:
            f.write(data)
        messagebox.showinfo('Saved', f'Output saved to {path}')

    def toggle_theme(self):
        if self.theme == 'light':
            self.root.configure(bg='#2b2b2b')
            self.theme = 'dark'
        else:
            self.root.configure(bg='#f5f5f5')
            self.theme = 'light'
if __name__ == '__main__':
    root = tk.Tk()
    app = VernamApp(root)
    root.mainloop()
    