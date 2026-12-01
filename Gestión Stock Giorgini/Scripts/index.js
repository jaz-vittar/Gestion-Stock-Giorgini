document.querySelector('form').addEventListener('submit', async function(e) {
  e.preventDefault();

  const usuario  = document.getElementById('usuario').value;
  const password = document.getElementById('password').value;

  try {
    const res = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, password })
    });

    const data = await res.json();

    if (res.ok) {
      localStorage.setItem('token',   data.token);
      localStorage.setItem('usuario', JSON.stringify(data.usuario));

      if (data.usuario.rol === 'administrador') {
        window.location.href = 'Administrador/Inicio.html';
      } else {
        window.location.href = 'Operario/Movimientos.html';
      }
    } else {
      alert(data.error || 'Usuario o contraseña incorrectos');
    }

  } catch (err) {
    alert('No se pudo conectar con el servidor. Verificá que el backend esté corriendo.');
  }
});