import React, { useState } from 'react';
import { Form, Input, Button, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../api';
import { setAuthData } from '../../Utils/auth';  // ← ADD THIS

const LoginPage = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onFinish = async (values) => {
    setLoading(true);
    
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: values.email,
          password: values.password,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Store token and user info
        setAuthData(data.token, data.userinfo);  // ← CHANGED THIS
        
        message.success(data.message || 'Login successful!');
        navigate('/dashboard');
      } else {
        message.error(data.message || 'Invalid credentials');
      }
    } catch (error) {
      console.error('Login error:', error);
      message.error('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Left side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-gray-50 p-8">
        <div className="w-full max-w-md bg-gray-200 p-10 shadow-lg">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <img 
              src="Images/logo.png" 
              alt="Logo" 
              className="h-20 w-auto"
            />
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800 text-center mb-2">Welcome,</h2>
            <p className="text-gray-500 text-center text-sm">Please enter your credentials to continue</p>
          </div>
          
          <Form
            name="login"
            onFinish={onFinish}
            layout="vertical"
            size="large"
          >
            <Form.Item
              label={<span className="text-gray-700 font-medium">Email</span>}
              name="email"
              rules={[
                { required: true, message: 'Email is required' },
                { type: 'email', message: 'Please enter a valid email address' }
              ]}
            >
              <Input 
                prefix={<UserOutlined className="text-gray-400" />} 
                placeholder="Enter your email"
                className="h-11"
              />
            </Form.Item>

            <Form.Item
              label={<span className="text-gray-700 font-medium">Password</span>}
              name="password"
              rules={[
                { required: true, message: 'Password is required' },
                { min: 6, message: 'Password must be at least 6 characters' }
              ]}
            >
              <Input.Password
                prefix={<LockOutlined className="text-gray-400" />}
                placeholder="Enter your password"
                className="h-11"
              />
            </Form.Item>

            <Form.Item className="mb-0 mt-6">
              <Button 
                type="primary" 
                htmlType="submit" 
                loading={loading}
                block
                className="h-11 bg-blue-600 hover:bg-blue-700 border-none text-base font-medium"
                style={{ borderRadius: 0 }}
              >
                Login
              </Button>
            </Form.Item>
          </Form>
        </div>
      </div>

      {/* Right side - Image */}
      <div className="hidden lg:block lg:w-1/2 relative">
        <img 
          src="Images/login.jpg" 
          alt="Login" 
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  );
};

export default LoginPage;