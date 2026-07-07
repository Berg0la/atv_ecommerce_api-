const express = require('express');
const db = require('./db');

const app = express();
app.use(express.json());


app.post('/usuarios', (req, res) => {
    const { nome, email, senha } = req.body;
    if (!nome || !email || !senha) {
        return res.status(400).json({ erro: 'Todos os campos sao obrigatorios' });
    }
    const query = 'INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)';
    db.query(query, [nome, email, senha], (err, result) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.status(201).json({ id: result.insertId, nome, email });
    });
});

app.get('/usuarios', (req, res) => {
    const query = 'SELECT id, nome, email, criado_em FROM usuarios';
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.status(200).json(results);
    });
});

app.put('/usuarios/:id', (req, res) => {
    const { id } = req.params;
    const { nome, email, senha } = req.body;
    if (!nome || !email || !senha) {
        return res.status(400).json({ erro: 'Todos os campos sao obrigatorios' });
    }
    const query = 'UPDATE usuarios SET nome = ?, email = ?, senha = ? WHERE id = ?';
    db.query(query, [nome, email, senha, id], (err) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.status(200).json({ mensagem: 'Usuario atualizado com sucesso' });
    });
});

app.delete('/usuarios/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM usuarios WHERE id = ?';
    db.query(query, [id], (err) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.status(200).json({ mensagem: 'Usuario deletado com sucesso' });
    });
});

app.post('/login', (req, res) => {
    const { email, senha } = req.body;
    if (!email || !senha) {
        return res.status(400).json({ erro: 'Email e senha sao obrigatorios' });
    }
    const query = 'SELECT * FROM usuarios WHERE email = ? AND senha = ?';
    db.query(query, [email, senha], (err, results) => {
        if (err) return res.status(500).json({ erro: err.message });
        if (results.length === 0) return res.status(401).json({ erro: 'Credenciais invalidas' });
        res.status(200).json({ mensagem: 'Login realizado com sucesso', usuario: results[0] });
    });
});


app.post('/lojas', (req, res) => {
    const { nome, cnpj } = req.body;
    if (!nome || !cnpj) {
        return res.status(400).json({ erro: 'Nome e CNPJ sao obrigatorios' });
    }
    const query = 'INSERT INTO lojas (nome, cnpj) VALUES (?, ?)';
    db.query(query, [nome, cnpj], (err, result) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.status(201).json({ id: result.insertId, nome, cnpj });
    });
});

app.get('/lojas', (req, res) => {
    const query = 'SELECT * FROM lojas';
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.status(200).json(results);
    });
});

app.put('/lojas/:id', (req, res) => {
    const { id } = req.params;
    const { nome, cnpj } = req.body;
    if (!nome || !cnpj) {
        return res.status(400).json({ erro: 'Nome e CNPJ sao obrigatorios' });
    }
    const query = 'UPDATE lojas SET nome = ?, cnpj = ? WHERE id = ?';
    db.query(query, [nome, cnpj, id], (err) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.status(200).json({ mensagem: 'Loja atualizada com sucesso' });
    });
});

app.delete('/lojas/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM lojas WHERE id = ?';
    db.query(query, [id], (err) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.status(200).json({ mensagem: 'Loja deletada com sucesso' });
    });
});


app.post('/produtos', (req, res) => {
    const { loam_id, loja_id, nome, descricao, preco, estoque } = req.body;
    const idLoja = loam_id || loja_id;
    if (!idLoja || !nome || !preco) {
        return res.status(400).json({ erro: 'Loja, nome e preco sao obrigatorios' });
    }
    const query = 'INSERT INTO produtos (loja_id, nome, descricao, preco, estoque) VALUES (?, ?, ?, ?, ?)';
    db.query(query, [idLoja, nome, descricao, preco, estoque || 0], (err, result) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.status(201).json({ id: result.insertId, loam_id: idLoja, nome, descricao, preco, estoque });
    });
});

app.get('/produtos', (req, res) => {
    const query = 'SELECT p.id, p.nome, p.descricao, p.preco, p.estoque, l.nome AS loja FROM produtos p JOIN lojas l ON p.loja_id = l.id';
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.status(200).json(results);
    });
});

app.put('/produtos/:id', (req, res) => {
    const { id } = req.params;
    const { nome, descricao, preco, estoque } = req.body;
    if (!nome || !preco || estoque === undefined) {
        return res.status(400).json({ erro: 'Nome, preco e estoque sao obrigatorios' });
    }
    const query = 'UPDATE produtos SET nome = ?, descricao = ?, preco = ?, estoque = ? WHERE id = ?';
    db.query(query, [nome, descricao, preco, estoque, id], (err) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.status(200).json({ mensagem: 'Produto atualizado com sucesso' });
    });
});

app.delete('/produtos/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM produtos WHERE id = ?';
    db.query(query, [id], (err) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.status(200).json({ mensagem: 'Produto deletado com sucesso' });
    });
});

app.post('/carrinho', (req, res) => {
    const { usuario_id, produto_id, quantidade } = req.body;
    if (!usuario_id || !produto_id || !quantidade) {
        return res.status(400).json({ erro: 'Todos os campos sao obrigatorios' });
    }
    const queryCarrinho = 'SELECT id FROM carrinho WHERE usuario_id = ?';
    db.query(queryCarrinho, [usuario_id], (err, carrinhos) => {
        if (err) return res.status(500).json({ erro: err.message });
        if (carrinhos.length === 0) {
            const insertCarrinho = 'INSERT INTO carrinho (usuario_id) VALUES (?)';
            db.query(insertCarrinho, [usuario_id], (err, resultCarrinho) => {
                if (err) return res.status(500).json({ erro: err.message });
                const carrinho_id = resultCarrinho.insertId;
                const insertItem = 'INSERT INTO itens_carrinho (carrinho_id, produto_id, quantidade) VALUES (?, ?, ?)';
                db.query(insertItem, [carrinho_id, produto_id, quantidade], (err) => {
                    if (err) return res.status(500).json({ erro: err.message });
                    res.status(201).json({ mensagem: 'Item adicionado ao carrinho' });
                });
            });
        } else {
            const carrinho_id = carrinhos[0].id;
            const insertItem = 'INSERT INTO itens_carrinho (carrinho_id, produto_id, quantidade) VALUES (?, ?, ?)';
            db.query(insertItem, [carrinho_id, produto_id, quantidade], (err) => {
                if (err) return res.status(500).json({ erro: err.message });
                res.status(201).json({ mensagem: 'Item adicionado ao carrinho' });
            });
        }
    });
});

app.get('/carrinho/:usuario_id', (req, res) => {
    const { usuario_id } = req.params;
    const query = 'SELECT ic.id AS item_id, p.nome, p.preco, ic.quantidade, l.nome AS loja FROM itens_carrinho ic JOIN carrinho c ON ic.carrinho_id = c.id JOIN produtos p ON ic.produto_id = p.id JOIN lojas l ON p.loja_id = l.id WHERE c.usuario_id = ?';
    db.query(query, [usuario_id], (err, results) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.status(200).json(results);
    });
});

app.put('/carrinho/item/:id', (req, res) => {
    const { id } = req.params;
    const { quantidade } = req.body;
    if (!quantidade) return res.status(400).json({ erro: 'Quantidade e obrigatoria' });
    const query = 'UPDATE itens_carrinho SET quantidade = ? WHERE id = ?';
    db.query(query, [quantidade, id], (err) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.status(200).json({ mensagem: 'Quantidade alterada com sucesso' });
    });
});

app.delete('/carrinho/item/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM itens_carrinho WHERE id = ?';
    db.query(query, [id], (err) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.status(200).json({ mensagem: 'Item removido do carrinho' });
    });
});

app.post('/pedidos', (req, res) => {
    const { usuario_id, total } = req.body;
    if (!usuario_id || !total) {
        return res.status(400).json({ erro: 'Usuario e total sao obrigatorios' });
    }
    const query = 'INSERT INTO pedidos (usuario_id, total) VALUES (?, ?)';
    db.query(query, [usuario_id, total], (err, result) => {
        if (err) return res.status(500).json({ erro: err.message });
        const deleteCarrinho = 'DELETE FROM carrinho WHERE usuario_id = ?';
        db.query(deleteCarrinho, [usuario_id], (err) => {
            if (err) return res.status(500).json({ erro: err.message });
            res.status(201).json({ id: result.insertId, usuario_id, total, status: 'Pendente' });
        });
    });
});

app.get('/pedidos/:usuario_id', (req, res) => {
    const { usuario_id } = req.params;
    const query = 'SELECT * FROM pedidos WHERE usuario_id = ?';
    db.query(query, [usuario_id], (err, results) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.status(200).json(results);
    });
});

app.put('/pedidos/:id', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    if (!status) return res.status(400).json({ erro: 'Status e obrigatorio' });
    const query = 'UPDATE pedidos SET status = ? WHERE id = ?';
    db.query(query, [status, id], (err) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.status(200).json({ mensagem: 'Status do pedido alterado com sucesso' });
    });
});

app.delete('/pedidos/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM pedidos WHERE id = ?';
    db.query(query, [id], (err) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.status(200).json({ mensagem: 'Pedido deletado com sucesso' });
    });
});

app.listen(3000, () => {
    console.log('Servidor rodando na porta 3000');
});