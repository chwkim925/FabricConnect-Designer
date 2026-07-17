import React, { useState, useMemo, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Stack,
  Typography,
  Divider,
  Alert,
  CircularProgress,
  Select,
  MenuItem,
  FormControl,
  InputLabel
} from '@mui/material';
import { ENDPOINT_SCHEMA } from '../../constants/apiSchema';
import { XIIQC_ENDPOINT_SCHEMA } from '../../constants/xiiqcSchema';
import { HttpMethod, Parameter } from '../../types/api.types';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store/store';
import { setCurrentRequest, setLoading, setResponse, setError } from '../../store/requestSlice';
import { addHistoryItem } from '../../store/historySlice';
import { apiClient } from '../../api/apiClient';

interface RequestBuilderProps {
  endpoint: string;
}

export const RequestBuilder: React.FC<RequestBuilderProps> = ({ endpoint }) => {
  const dispatch = useDispatch<AppDispatch>();
  const isLoading = useSelector((state: RootState) => state.request.isLoading);
  const [parameters, setParameters] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [requestError, setRequestError] = useState<string | null>(null);
  const [platform, setPlatform] = useState<'ExtremePlatformONE' | 'ExtremeIQ-Controller'>('ExtremePlatformONE');

  useEffect(() => {
    const storedPlatform = localStorage.getItem('platform') as 'ExtremePlatformONE' | 'ExtremeIQ-Controller' | null;
    if (storedPlatform) {
      setPlatform(storedPlatform);
    }
  }, []);

  const currentSchema = platform === 'ExtremeIQ-Controller' ? XIIQC_ENDPOINT_SCHEMA : ENDPOINT_SCHEMA;
  const endpointConfig = currentSchema[endpoint];

  const methodColor = useMemo(() => {
    const method = endpointConfig?.method;
    switch (method) {
      case 'GET': return 'info';
      case 'POST': return 'success';
      case 'PUT': return 'warning';
      case 'DELETE': return 'error';
      default: return 'default';
    }
  }, [endpointConfig?.method]);

  const handleParameterChange = (paramName: string, value: any) => {
    setParameters(prev => ({
      ...prev,
      [paramName]: value
    }));
    setErrors(prev => ({
      ...prev,
      [paramName]: ''
    }));
  };

  const validateParameters = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (endpointConfig?.parameters) {
      Object.entries(endpointConfig.parameters).forEach(([paramName, paramConfig]) => {
        if (paramConfig.required && !parameters[paramName]) {
          newErrors[paramName] = 'This field is required';
        }
      });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const buildUrl = (): string => {
    let url = endpoint.replace('GET ', '').replace('POST ', '').replace('PUT ', '').replace('DELETE ', '');

    if (endpointConfig?.pathParams) {
      Object.entries(endpointConfig.pathParams).forEach(([paramName, _]) => {
        const value = parameters[paramName];
        if (value) {
          url = url.replace(`{${paramName}}`, value);
        }
      });
    }

    return url;
  };

  const buildQueryString = (): string => {
    const queryParams = new URLSearchParams();

    if (endpointConfig?.parameters) {
      Object.entries(endpointConfig.parameters).forEach(([paramName, _]) => {
        const value = parameters[paramName];
        if (value) {
          queryParams.append(paramName, value);
        }
      });
    }

    const qs = queryParams.toString();
    return qs ? `?${qs}` : '';
  };

  const getFullUrl = (): string => {
    const baseUrl = buildUrl();
    const queryString = buildQueryString();
    return baseUrl + queryString;
  };

  const buildRequestBody = (): any => {
    if (!endpointConfig?.requestBodySchema) return undefined;

    const body: Record<string, any> = {};
    Object.keys(endpointConfig.requestBodySchema).forEach(fieldName => {
      if (parameters[fieldName] !== undefined) {
        body[fieldName] = parameters[fieldName];
      }
    });

    return Object.keys(body).length > 0 ? body : undefined;
  };

  const handleSendRequest = async () => {
    if (!validateParameters()) {
      setRequestError('Please fill in all required fields');
      return;
    }

    dispatch(setLoading(true));
    setRequestError(null);

    try {
      const method = endpointConfig.method.toLowerCase() as any;
      const url = getFullUrl();
      const body = buildRequestBody();

      const startTime = Date.now();
      let response;

      switch (method) {
        case 'get':
          response = await apiClient.get(url);
          break;
        case 'post':
          response = await apiClient.post(url, body);
          break;
        case 'put':
          response = await apiClient.put(url, body);
          break;
        case 'delete':
          response = await apiClient.delete(url);
          break;
        default:
          throw new Error(`Unsupported method: ${method}`);
      }

      const responseTime = Date.now() - startTime;

      dispatch(setResponse({
        statusCode: response.status,
        statusText: response.statusText,
        headers: response.headers as Record<string, string>,
        body: response.data,
        responseTime,
        timestamp: new Date().toISOString()
      }));

      dispatch(addHistoryItem({
        method: endpointConfig.method,
        endpoint: endpoint.replace(endpointConfig.method + ' ', ''),
        parameters: parameters,
        headers: {},
        statusCode: response.status,
        responseTime
      }));
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || 'Request failed';
      setRequestError(errorMsg);
      dispatch(setError(errorMsg));

      if (error.response) {
        dispatch(setResponse({
          statusCode: error.response.status,
          statusText: error.response.statusText,
          headers: error.response.headers as Record<string, string>,
          body: error.response.data,
          responseTime: 0,
          timestamp: new Date().toISOString()
        }));
      }
    } finally {
      dispatch(setLoading(false));
    }
  };

  if (!endpointConfig) {
    return (
      <Box sx={{ p: 2 }}>
        <Alert severity="error">Endpoint configuration not found</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2, height: '100%', overflow: 'auto' }}>
      <Card>
        <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* Endpoint Header */}
          <Box>
            <Typography variant="subtitle2" color="textSecondary">
              {endpointConfig.category}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
              <Typography
                variant="body2"
                sx={{
                  px: 1,
                  py: 0.5,
                  bgcolor: `${methodColor}.main`,
                  color: 'white',
                  borderRadius: 1,
                  fontWeight: 'bold',
                  minWidth: '50px',
                  textAlign: 'center'
                }}
              >
                {endpointConfig.method}
              </Typography>
              <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                {endpoint.replace(endpointConfig.method + ' ', '')}
              </Typography>
            </Box>
            <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
              {endpointConfig.description}
            </Typography>
          </Box>

          <Divider />

          {/* Parameters */}
          {(endpointConfig.pathParams || endpointConfig.parameters || endpointConfig.requestBodySchema) && (
            <>
              <Typography variant="subtitle2">Parameters</Typography>
              <Stack spacing={2}>
                {/* Path Parameters */}
                {endpointConfig.pathParams && Object.entries(endpointConfig.pathParams).map(([name, param]) => (
                  <TextField
                    key={`path-${name}`}
                    size="small"
                    label={`${name} (Path)${param.required ? ' *' : ''}`}
                    required={param.required}
                    value={parameters[name] || ''}
                    onChange={(e) => handleParameterChange(name, e.target.value)}
                    error={!!errors[name]}
                    helperText={errors[name] || param.description}
                    placeholder={param.placeholder}
                    InputLabelProps={{
                      sx: {
                        color: param.required ? 'error.main' : 'textSecondary'
                      }
                    }}
                  />
                ))}

                {/* Query Parameters */}
                {endpointConfig.parameters && Object.entries(endpointConfig.parameters).map(([name, param]) => (
                  <TextField
                    key={`query-${name}`}
                    size="small"
                    label={`${name} (Query)${param.required ? ' *' : ''}`}
                    required={param.required}
                    type={param.type === 'number' ? 'number' : 'text'}
                    value={parameters[name] || ''}
                    onChange={(e) => handleParameterChange(name, e.target.value)}
                    error={!!errors[name]}
                    helperText={errors[name] || param.description}
                    placeholder={param.placeholder}
                    defaultValue={param.default}
                    InputLabelProps={{
                      sx: {
                        color: param.required ? 'error.main' : 'textSecondary'
                      }
                    }}
                  />
                ))}

                {/* Request Body Fields */}
                {endpointConfig.requestBodySchema && Object.entries(endpointConfig.requestBodySchema).map(([name, param]) => {
                  const fieldLabel = `${name} (Body)${param.required ? ' *' : ''}`;
                  const labelColor = param.required ? 'error' : 'textSecondary';

                  // Select/Dropdown fields
                  if (param.type === 'select' && param.enum) {
                    return (
                      <FormControl key={`body-${name}`} size="small" fullWidth error={!!errors[name]}>
                        <InputLabel sx={{ color: labelColor }}>
                          {fieldLabel}
                        </InputLabel>
                        <Select
                          label={fieldLabel}
                          value={parameters[name] || ''}
                          onChange={(e) => handleParameterChange(name, e.target.value)}
                        >
                          <MenuItem value="">
                            <em>Select {name}</em>
                          </MenuItem>
                          {param.enum.map((option: string) => (
                            <MenuItem key={option} value={option}>
                              {option}
                            </MenuItem>
                          ))}
                        </Select>
                        {errors[name] && (
                          <Typography variant="caption" color="error" sx={{ mt: 0.5 }}>
                            {errors[name]}
                          </Typography>
                        )}
                        {!errors[name] && (
                          <Typography variant="caption" color="textSecondary" sx={{ mt: 0.5 }}>
                            {param.description}
                          </Typography>
                        )}
                      </FormControl>
                    );
                  }

                  // Text/Number fields
                  return (
                    <TextField
                      key={`body-${name}`}
                      size="small"
                      label={fieldLabel}
                      required={param.required}
                      type={param.type === 'number' ? 'number' : 'text'}
                      value={parameters[name] || ''}
                      onChange={(e) => handleParameterChange(name, e.target.value)}
                      error={!!errors[name]}
                      helperText={errors[name] || param.description}
                      placeholder={param.placeholder}
                      multiline={param.type === 'object'}
                      rows={param.type === 'object' ? 4 : 1}
                      InputLabelProps={{
                        sx: {
                          color: param.required ? 'error.main' : 'textSecondary'
                        }
                      }}
                    />
                  );
                })}
              </Stack>
            </>
          )}

          <Divider />

          {/* Request Preview */}
          <Box sx={{ bgcolor: 'grey.100', p: 1.5, borderRadius: 1 }}>
            <Typography variant="caption" color="textSecondary">
              Request URL:
            </Typography>
            <Typography variant="body2" sx={{ fontFamily: 'monospace', wordBreak: 'break-all', mt: 0.5 }}>
              {getFullUrl()}
            </Typography>
          </Box>

          {/* Error Alert */}
          {requestError && <Alert severity="error">{requestError}</Alert>}

          {/* Send Button */}
          <Button
            fullWidth
            variant="contained"
            onClick={handleSendRequest}
            disabled={isLoading}
            sx={{ py: 1.5 }}
          >
            {isLoading ? (
              <>
                <CircularProgress size={20} sx={{ mr: 1 }} />
                Sending...
              </>
            ) : (
              'Send Request'
            )}
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
};
