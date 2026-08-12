<template>
  <div class="landing-container">
    <header class="header">
      <div class="logo">
        <h1>FultonSafe</h1>
      </div>
      <nav class="nav-links">
        <a href="/">Inicio</a>
        <a href="#products">Productos</a>
        <a href="/dashboard/">Acceso</a>
      </nav>
    </header>
    
    <main class="main-content">
      <section class="hero">
        <h2>Bienvenido a FultonSafe</h2>
        <p>La mejor tienda para tus necesidades de seguridad.</p>
        <button class="cta-button">Ver Productos</button>
      </section>
    </main>

    <footer class="footer">
      <p>&copy; 2026 FultonSafe. Todos los derechos reservados.</p>
    </footer>
  </div>
</template>

<script setup>
// Aquí podemos agregar la lógica de la tienda pública, llamada a APIs de productos, etc.
</script>

<style scoped>
body {
  margin: 0;
  font-family: 'Inter', sans-serif;
}

.landing-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  background-color: #1a1a1a;
  color: white;
}

.logo h1 {
  margin: 0;
  font-size: 1.5rem;
  color: #fff;
}

.nav-links a {
  color: #e0e0e0;
  text-decoration: none;
  margin-left: 1.5rem;
  font-weight: 500;
  transition: color 0.3s;
}

.nav-links a:hover {
  color: #4CAF50;
}

.main-content {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f9f9f9;
  text-align: center;
  padding: 3rem 1rem;
}

.hero h2 {
  font-size: 3rem;
  color: #333;
  margin-bottom: 1rem;
}

.hero p {
  font-size: 1.25rem;
  color: #666;
  margin-bottom: 2rem;
}

.cta-button {
  background-color: #4CAF50;
  color: white;
  border: none;
  padding: 0.75rem 2rem;
  font-size: 1.1rem;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.cta-button:hover {
  background-color: #45a049;
}

.footer {
  text-align: center;
  padding: 1rem;
  background-color: #222;
  color: #888;
}
</style>
